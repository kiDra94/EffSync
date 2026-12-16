/**
 * Row shapes the communication ports return: Prisma's generated types,
 * imported type-only (decision G1).
 */
import type { Prisma } from "@prisma/client";

/** A chat room's row. */
export type ChatRoomRecord = Prisma.chat_roomsGetPayload<object>;
/** A room with its members and their names. */
export type ChatRoomWithMembers = Prisma.chat_roomsGetPayload<{
  include: {
    chat_room_users: {
      select: {
        user_id: true;
        joined_at: true;
        users: {
          select: {
            user_id: true;
            firstname: true;
            lastname: true;
            username: true;
          };
        };
      };
    };
  };
}>;
/**
 * #147 FE12 (K10): a room in the list, with its newest message; #160: and
 * each member's read marker, which the service keeps in direct chats only.
 */
export type ChatRoomListEntry = Prisma.chat_roomsGetPayload<{
  include: {
    chat_room_users: {
      select: {
        user_id: true;
        joined_at: true;
        last_read_message_id: true;
        users: {
          select: {
            user_id: true;
            firstname: true;
            lastname: true;
            username: true;
          };
        };
      };
    };
    chat_messages: {
      select: {
        message_id: true;
        user_id: true;
        message: true;
        file_path: true;
        created_at: true;
        users: { select: { firstname: true; lastname: true; username: true } };
      };
    };
  };
}>;
/** A user's membership in a room; left_at is set once they leave. */
export type MembershipRecord = Prisma.chat_room_usersGetPayload<object>;
/** A chat message's row. */
export type ChatMessageRecord = Prisma.chat_messagesGetPayload<object>;
/** A message with its author's name. */
export type ChatMessageWithAuthor = Prisma.chat_messagesGetPayload<{
  include: {
    users: {
      select: {
        user_id: true;
        username: true;
        firstname: true;
        lastname: true;
      };
    };
  };
}>;

/** What a group chat is linked to (T29, M21). */
export type ChatLink = { task_id: number } | { class_id: number };

/**
 * A new room's fields; the repository ignores the links and the hash (T29,
 * T113).
 */
export interface NewChatRoom {
  name?: string;
  task_id?: number;
  class_id?: number;
  is_private?: boolean;
  direct_chat_hash?: string;
}
