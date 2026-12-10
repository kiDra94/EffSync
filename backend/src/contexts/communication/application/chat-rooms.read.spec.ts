/**
 * #160 RT1: the read markers of ChatRoomsService (proposals P1, P3, P5)
 * against a fake repository and realtime.
 */
import { ForbiddenException, NotFoundException } from "@nestjs/common";
import { ChatRoomsService } from "./chat-rooms.service";
import type { ChatRoomRepository } from "./ports/chat-room.repository";
import type { ChatRealtime } from "./chat-realtime";
import type { UnitOfWork } from "../../../shared/application/unit-of-work";

const member = (user_id: number, last_read_message_id: number | null) => ({
  user_id,
  joined_at: new Date("2026-12-10T08:00:00.000Z"),
  last_read_message_id,
  users: { user_id, firstname: "F", lastname: "L", username: `u${user_id}` },
});

function setup() {
  const rooms = {
    findActiveOf: jest.fn().mockResolvedValue([
      {
        room_id: 1,
        direct_chat_hash: "direct_3_6",
        chat_room_users: [member(3, 10), member(6, 8)],
        chat_messages: [],
      },
      {
        room_id: 2,
        direct_chat_hash: null,
        chat_room_users: [member(3, 12), member(6, null)],
        chat_messages: [],
      },
    ]),
    unreadCounts: jest.fn().mockResolvedValue(new Map([[2, 4]])),
    findById: jest.fn().mockResolvedValue({
      room_id: 1,
      direct_chat_hash: "direct_3_6",
    }),
    markRead: jest.fn().mockResolvedValue({ before: 12, after: 15 }),
  };
  const realtime = { announceRead: jest.fn() };
  const inline = {
    run: (work: () => unknown) => work(),
  } as unknown as UnitOfWork;
  const service = new ChatRoomsService(
    rooms as unknown as ChatRoomRepository,
    inline,
    {} as never,
    {} as never,
    {} as never,
    realtime as unknown as ChatRealtime,
  );
  return { rooms, realtime, service };
}

describe("ChatRoomsService read markers (#160)", () => {
  it("adds the unread count to every room, 0 where the query has none", async () => {
    const { service } = setup();

    const list = await service.findRoomsByUser(3);

    expect(list.map((room) => [room.room_id, room.unread_count])).toEqual([
      [1, 0],
      [2, 4],
    ]);
  });

  // P3: a group's read markers would tell everyone who read what
  it("keeps the members' read markers in direct chats only", async () => {
    const { service } = setup();

    const [direct, group] = await service.findRoomsByUser(3);

    const markers = direct.chat_room_users.map(
      (m) => (m as { last_read_message_id?: number }).last_read_message_id,
    );
    expect(markers).toEqual([10, 8]);
    for (const m of group.chat_room_users) {
      expect(m).not.toHaveProperty("last_read_message_id");
    }
  });

  it("marks a direct chat read and tells the room", async () => {
    const { service, rooms, realtime } = setup();

    await expect(service.markRead(1, 3)).resolves.toEqual({
      room_id: 1,
      last_read_message_id: 15,
    });
    expect(rooms.markRead).toHaveBeenCalledWith(1, 3, null);
    expect(realtime.announceRead).toHaveBeenCalledWith(1, 3, 15);
  });

  // RT1 review: the client names the newest message it showed
  it("passes the newest shown message on", async () => {
    const { service, rooms } = setup();

    await service.markRead(1, 3, 14);

    expect(rooms.markRead).toHaveBeenCalledWith(1, 3, 14);
  });

  it("marks a group read without telling anyone", async () => {
    const { service, rooms, realtime } = setup();
    rooms.findById.mockResolvedValue({ room_id: 2, direct_chat_hash: null });

    await service.markRead(2, 3);

    expect(rooms.markRead).toHaveBeenCalledWith(2, 3, null);
    expect(realtime.announceRead).not.toHaveBeenCalled();
  });

  // RT1 review: a read that moves nothing sends no event
  it("tells nobody when the marker didn't move or the room has no message", async () => {
    const { service, rooms, realtime } = setup();

    rooms.markRead.mockResolvedValueOnce({ before: 15, after: 15 });
    await service.markRead(1, 3);
    rooms.markRead.mockResolvedValueOnce({ before: null, after: null });
    await expect(service.markRead(1, 3)).resolves.toEqual({
      room_id: 1,
      last_read_message_id: null,
    });

    expect(realtime.announceRead).not.toHaveBeenCalled();
  });

  it("refuses an unknown room (404) and a non-member (403)", async () => {
    const { service, rooms } = setup();

    rooms.findById.mockResolvedValueOnce(null);
    await expect(service.markRead(99, 3)).rejects.toBeInstanceOf(
      NotFoundException,
    );
    expect(rooms.markRead).not.toHaveBeenCalled();
    // RT1 review: also when the membership ends between the checks
    rooms.markRead.mockResolvedValueOnce(null);
    await expect(service.markRead(1, 7)).rejects.toBeInstanceOf(
      ForbiddenException,
    );
  });
});
