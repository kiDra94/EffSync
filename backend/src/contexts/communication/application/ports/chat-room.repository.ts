import type {
  ChatLink,
  ChatRoomRecord,
  ChatRoomListEntry,
  ChatRoomWithMembers,
  MembershipRecord,
  NewChatRoom,
} from "./chat-records";

/**
 * Chat rooms and their memberships (port; Prisma in infrastructure): the
 * queries ChatRoomsService made before M20 (decision G1). A membership is
 * active while `left_at` is null (T128).
 */
export abstract class ChatRoomRepository {
  /** The room, with its creator as the first member. */
  abstract create(
    room: NewChatRoom,
    creatorId: number,
  ): Promise<ChatRoomRecord>;
  /** The user's active rooms, each with its newest message (#147 FE12, K10). */
  abstract findActiveOf(userId: number): Promise<ChatRoomListEntry[]>;
  /**
   * #160 (P5): others' messages after the user's read marker, or after
   * joining without one, per active room; rooms with none are missing.
   */
  abstract unreadCounts(userId: number): Promise<Map<number, number>>;
  /**
   * #160 (P1): moves the active membership's marker to `upTo` (or the room's
   * newest message without it), at most the newest one and never backwards.
   * The marker before and after (null without messages), or null without an
   * active membership.
   */
  abstract markRead(
    roomId: number,
    userId: number,
    upTo: number | null,
  ): Promise<{ before: number | null; after: number | null } | null>;
  /** The IDs of the user's active rooms (a socket's channels, M20). */
  abstract findActiveRoomIds(userId: number): Promise<number[]>;
  abstract findById(roomId: number): Promise<ChatRoomRecord | null>;
  abstract exists(roomId: number): Promise<boolean>;
  abstract findCreator(
    roomId: number,
  ): Promise<{ created_by: number | null } | null>;
  abstract update(
    roomId: number,
    data: { name?: string },
  ): Promise<ChatRoomRecord>;
  /** Deletes the room with its memberships and messages. */
  abstract delete(roomId: number): Promise<ChatRoomRecord>;

  // T113, T29 (M21): DMs by their hash, chats linked to a task or a class.
  // The find-or-create runs under lockDirect/lockLink in one unit of work.
  abstract findByHash(hash: string): Promise<ChatRoomRecord | null>;
  /** A private room with the hash and both users as members. */
  abstract createDirect(
    hash: string,
    creatorId: number,
    partnerId: number,
  ): Promise<ChatRoomRecord>;
  /**
   * Holds a transaction lock on the direct chat's hash, so two first
   * messages don't create two rooms.
   */
  abstract lockDirect(hash: string): Promise<void>;
  /** The task's or class's public chat, the oldest if there are several. */
  abstract findLinked(link: ChatLink): Promise<ChatRoomRecord | null>;
  /**
   * Creates the task's or class's chat, owned by the task's creator or the
   * class's head teacher.
   */
  abstract createLinked(
    link: ChatLink,
    name: string,
    ownerId: number,
  ): Promise<ChatRoomRecord>;
  /**
   * Holds a transaction lock on the task or class, so two first calls don't
   * create two chats.
   */
  abstract lockLink(link: ChatLink): Promise<void>;
  /** Gives each user an active membership; returns those who got a new one. */
  abstract ensureMembers(roomId: number, userIds: number[]): Promise<number[]>;
  /**
   * Adds only users who never were members, so leaving or a removal
   * sticks; returns those added.
   */
  abstract addNewMembers(roomId: number, userIds: number[]): Promise<number[]>;

  abstract findActiveMembership(
    roomId: number,
    userId: number,
  ): Promise<MembershipRecord | null>;
  abstract addMember(roomId: number, userId: number): Promise<MembershipRecord>;
  /** Sets left_at: the user has left the room, and their messages stay. */
  abstract endMembership(
    membership: MembershipRecord,
  ): Promise<MembershipRecord>;
}
