import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  Logger,
  NotFoundException,
} from "@nestjs/common";
import { Notifier } from "../../notifications/application";
import { PermissionsService } from "../../identity-access/application";
import { ClassChatService } from "../../school-organization/application";
import { TaskChatService } from "../../task-management/application";
import { directChatHash, isDirectChat } from "../domain/direct-chat";
import { ChatRealtime } from "./chat-realtime";
import { UnitOfWork } from "../../../shared/application/unit-of-work";
import { ChatRoomRepository } from "./ports/chat-room.repository";
import type { ChatLink, NewChatRoom } from "./ports/chat-records";

/** Chat rooms and memberships (T02, T96, decision Q14). */
@Injectable()
export class ChatRoomsService {
  private readonly logger = new Logger(ChatRoomsService.name);

  constructor(
    private readonly rooms: ChatRoomRepository,
    private readonly unitOfWork: UnitOfWork,
    private readonly permissions: PermissionsService,
    private readonly taskChats: TaskChatService,
    private readonly classChats: ClassChatService,
    private readonly realtime: ChatRealtime,
    private readonly notifier: Notifier,
  ) {}

  /**
   * The one DM of two users (T113, 07_…:267-269): the server builds the
   * hash from both IDs; a second request, from either side, gets the same
   * room, and both are (again) its members.
   */
  async openDirect(requesterId: number, partnerId: number) {
    if (partnerId === requesterId) {
      throw new BadRequestException("Kein Direktchat mit sich selbst");
    }
    // an active account (the ghost user and unknown IDs have no permissions)
    if (!(await this.permissions.hasPermission(partnerId, "view_dashboard"))) {
      throw new NotFoundException(`Benutzer ${partnerId} nicht gefunden`);
    }
    const hash = directChatHash(requesterId, partnerId);
    const people = [requesterId, partnerId];
    // under a lock, so two first requests make one room (review M21)
    const { room, added } = await this.unitOfWork.run(async () => {
      await this.rooms.lockDirect(hash);
      const existing = await this.rooms.findByHash(hash);
      if (!existing) {
        return {
          room: await this.rooms.createDirect(hash, requesterId, partnerId),
          added: people,
        };
      }
      // a DM is the pair's one conversation: both are (again) in it
      return {
        room: existing,
        added: await this.rooms.ensureMembers(existing.room_id, people),
      };
    });
    this.realtime.subscribeUsersToRoom(added, room.room_id);
    return room;
  }

  /** The chat of a task (T29): for whoever sees the task; its people are members. */
  async openTaskChat(taskId: number, requesterId: number) {
    const task = await this.taskChats.forChat(taskId, requesterId);
    if (!task) throw new NotFoundException(`Aufgabe ${taskId} nicht gefunden`);
    return this.openLinked(
      { task_id: taskId },
      `Aufgabe: ${task.title ?? taskId}`,
      // the task's creator owns its chat, not whoever opens it first
      task.creatorId ?? requesterId,
      requesterId,
      task.participantIds,
    );
  }

  /** The chat of a class (T29, decision D2): for its students and teachers. */
  async openClassChat(classId: number, requesterId: number) {
    const cls = await this.classChats.forChat(classId);
    if (!cls) throw new NotFoundException(`Klasse ${classId} nicht gefunden`);
    if (!cls.memberIds.includes(requesterId)) {
      throw new ForbiddenException(
        "Nur Mitglieder der Klasse öffnen ihren Chat",
      );
    }
    return this.openLinked(
      { class_id: classId },
      `${cls.name ?? `Klasse ${classId}`} Klassenchat`,
      // the head teacher owns the class chat, not whoever opens it first
      cls.headTeacherId ?? requesterId,
      requesterId,
      cls.memberIds,
    );
  }

  /**
   * One linked chat, found or created under a lock; the requester is (again)
   * a member, the other people only if they never were (leaving sticks).
   */
  private async openLinked(
    link: ChatLink,
    name: string,
    ownerId: number,
    requesterId: number,
    peopleIds: number[],
  ) {
    const { room, added } = await this.unitOfWork.run(async () => {
      await this.rooms.lockLink(link);
      const found =
        (await this.rooms.findLinked(link)) ??
        (await this.rooms.createLinked(link, name, ownerId));
      const rejoined = await this.rooms.ensureMembers(found.room_id, [
        requesterId,
      ]);
      const others = await this.rooms.addNewMembers(
        found.room_id,
        peopleIds.filter((id) => id !== requesterId),
      );
      return { room: found, added: [...rejoined, ...others] };
    });
    this.realtime.subscribeUsersToRoom(added, room.room_id);
    return room;
  }

  createRoom(room: NewChatRoom, userId: number) {
    return this.rooms.create(room, userId);
  }

  /**
   * The user's rooms with their unread counts (#160, P5); the members' read
   * markers stay in direct chats only, so a group tells nobody who read what
   * (P3).
   */
  async findRoomsByUser(userId: number) {
    const [rooms, unread] = await Promise.all([
      this.rooms.findActiveOf(userId),
      this.rooms.unreadCounts(userId),
    ]);
    return rooms.map((room) => ({
      ...room,
      chat_room_users: isDirectChat(room)
        ? room.chat_room_users
        : room.chat_room_users.map(
            ({ last_read_message_id, ...member }) => member,
          ),
      unread_count: unread.get(room.room_id) ?? 0,
    }));
  }

  /**
   * #160 (P1, P3): the requester has read the room up to `upTo`, the newest
   * message their client showed (or the room's newest without it); a direct
   * chat's other member hears about it when the marker moved (RT1 review).
   */
  async markRead(roomId: number, userId: number, upTo: number | null = null) {
    const room = await this.rooms.findById(roomId);
    if (!room) throw new NotFoundException("Room not found!");
    // the update finds no active membership: not (or no longer) a member
    const marker = await this.rooms.markRead(roomId, userId, upTo);
    if (!marker)
      throw new ForbiddenException("You are not a member of this room!");
    if (
      isDirectChat(room) &&
      marker.after !== null &&
      marker.after !== marker.before
    ) {
      this.realtime.announceRead(roomId, userId, marker.after);
    }
    // the bell and the chat badge count the chat notifications (manual
    // check): those up to the marker are read too, also when it didn't move;
    // a failure doesn't fail the read
    if (marker.after !== null) {
      try {
        await this.notifier.markChatRead(userId, roomId, marker.after);
      } catch (error) {
        this.logger.error("Failed to read the chat notifications", error);
      }
    }
    return { room_id: roomId, last_read_message_id: marker.after };
  }

  findOne(roomId: number) {
    return this.rooms.findById(roomId);
  }

  // #174 SR2: only the name, whatever else the caller hands in
  updateRoom(roomId: number, { name }: { name?: string }) {
    return this.rooms.update(roomId, { name });
  }

  async deleteRoom(roomId: number, userId: number) {
    const room = await this.rooms.findById(roomId);
    if (!room) throw new NotFoundException("Room not found");
    if (room.created_by !== userId)
      throw new ForbiddenException("Only the creator can delete this room");

    return this.unitOfWork.run(() => this.rooms.delete(roomId));
  }

  joinRoom(roomId: number, userId: number) {
    return this.unitOfWork.run(async () => {
      if (!(await this.rooms.findById(roomId)))
        throw new NotFoundException("Room does not exist!");

      const membership = await this.rooms.findActiveMembership(roomId, userId);
      if (membership) return membership;
      return this.rooms.addMember(roomId, userId);
    });
  }

  async leaveRoom(roomId: number, userId: number) {
    const ended = await this.unitOfWork.run(async () => {
      const membership = await this.rooms.findActiveMembership(roomId, userId);
      if (!membership) return null;
      return this.rooms.endMembership(membership);
    });
    // #160 (review): a room left can't be opened to read its chat
    // notifications, so they are read now; a failure doesn't undo the leave
    if (ended) {
      try {
        await this.notifier.markChatRead(userId, roomId, null);
      } catch (error) {
        this.logger.error("Failed to read the chat notifications", error);
      }
    }
    return ended;
  }

  async assertIsMember(roomId: number, userId: number) {
    if (!(await this.rooms.exists(roomId)))
      throw new NotFoundException("Room not found!");

    if (!(await this.rooms.findActiveMembership(roomId, userId)))
      throw new ForbiddenException("You are not a member of this room!");
  }

  async assertIsCreator(roomId: number, userId: number) {
    const room = await this.rooms.findCreator(roomId);
    if (!room) throw new NotFoundException("Room not found!");
    if (room.created_by !== userId)
      throw new ForbiddenException("Only the room creator can do this!");
  }
}
