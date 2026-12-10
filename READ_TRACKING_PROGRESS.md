# Read Tracking Progress – EffSync

Log of issue #160; the plan is [READ_TRACKING_GOALS.md](READ_TRACKING_GOALS.md).

## 2026-12-10 – RT1: Read markers in the API

**Done:**
- **Migration `20261210100000_chat_read_marker`:**
  - adds `chat_room_users.last_read_message_id INT NULL`, with no foreign key (P1)
  - starts every active membership at its room's newest message (P2)
- **`PrismaChatRoomRepository`:**
  - `unreadCounts(userId)`: one grouped raw query. It counts others' messages after the marker, or with `created_at >= joined_at` when there is no marker (P5).
  - `markRead(roomId, userId, upTo)`: one `UPDATE … FROM (… FOR UPDATE)`. It moves the marker to `upTo`, capped at the room's newest message, never backwards. It returns the marker before and after, or `null` without an active membership.
  - `findActiveOf` selects each member's `last_read_message_id`.
- **`ChatRoomsService`:**
  - `findRoomsByUser` adds `unread_count` and drops the members' markers outside direct chats (P3, `isDirectChat` in `domain/direct-chat.ts`).
  - `markRead` answers 404 for an unknown room and 403 without an active membership. It calls `ChatRealtime.announceRead`, which sends `room:read { roomId, userId, messageId }` to the room's channel, only for a direct chat and only when the marker moved.
- **`POST /chat-rooms/:id/read`:** an optional body `{ message_id }` (`MarkReadDto`, an integer ≥ 1). Swagger describes the route and the new fields of `GET /chat-rooms`.

**Tests:**
- New `chat-rooms.read.spec.ts` (7 tests):
  - the counts, 0 where the query has none
  - markers in direct chats only
  - the event for direct chats only, and only when the marker moved
  - `upTo` passed on
  - 404 and 403, including a membership that ends between the checks
- New `test/chat-read.e2e-spec.ts` (9 tests):
  - counting since joining, never the own messages
  - reading and the messages after it
  - reading up to a named message, capped at the newest; `message_id: 0` gives 400
  - never backwards after the newest message is deleted
  - 404, 403 and 400
  - a rejoin starts fresh
  - markers in a direct chat and none in a group
  - `room:read` on a real Socket.io client
  - the migration's SQL on its own rooms
- `chat-rooms.service.characterization.spec.ts`: its Prisma mock gets `$queryRaw` (no unread messages).

**Verified:**
- **S1:**
  - `lint:check`, `tsc`, `knip`, depcruise clean
  - `build` passes
  - unit tests 786 of 786
  - `test:e2e` 44 suites, 246 of 246

**Review** (`code-review` on the diff, five findings):
- **Fixed:**
  1. A read could mark a message the client never showed, and show its sender "Gelesen". The route now takes the newest shown message (`message_id`).
  2. Every read in a direct chat sent `room:read`, even when nothing moved. It is now sent only when the marker moved.
  3. Leaving between the checks and the update answered 200 with a `null` marker. It now answers 403, because the update finds no membership.
  4. A message with exactly the joining time didn't count. The query now uses `>=`.
- **Accepted:** sequence ids can commit out of order, so a message in a window of a few milliseconds may never count as unread. This is logged as a known limitation in the plan's decisions log.
- **Learned:** the socket e2e had to read a new message on each attempt, because a read that moves nothing now sends no event.
