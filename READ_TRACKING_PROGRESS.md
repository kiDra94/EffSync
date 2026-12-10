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

RT1 commit: `a4848360`.

## 2026-12-10 – RT2: Badges and "Gelesen" in the chat

**Done:**
- `api/chat.js`: `markRoomRead(roomId, messageId)` → `POST /chat-rooms/:id/read` with `{ message_id }`.
- **`chatStore`:**
  - `getRooms` takes the badges from `unread_count`. The open room gets none.
  - `markRead` runs per room (P4): at once when a room opens, then at most every 3 s, and the last one is always sent. It reads up to the newest message shown at the moment it was asked for.
  - `readOpenRoom` reads the open room when the tab is visible.
  - `applyRead` handles `room:read`: the member's marker never moves backwards, and the user's own read in another tab clears the badge here.
  - A new message in the open room is read only while the tab is visible.
- `useChat`: `room:read` → `chatStore.applyRead`.
- **`ChatView`:**
  - `visibilitychange` → `readOpenRoom`.
  - Leaving the page calls `closeRoom`, so messages that arrive away from the chat count as unread.
- **`ChatWindow`:** in a direct chat, the own newest message the other person has read gets `seen` (P3). The receipt needs the server's marker, so groups never show it.
- **`ChatMessage`:** "08:52 · Gelesen" at the end of a run, or "Gelesen" alone inside a run.
- de "Gelesen", en "Seen" (`chat.seen`).

**Tests:**
- `chatStore.spec.js` (+16):
  - the badges after a load, with none for the open room
  - the read on opening, the 3 s throttle, no read for own messages or other rooms
  - a hidden tab, no open room, a failed read
  - `room:read` never backwards
  - the review cases below
- `ChatWindow.spec.js` (+4): the receipt on the right message, none before a read, following a new marker, none in a group.
- `ChatMessage.spec.js` (+1): the receipt with and without the time.
- `ChatView.spec.js` (+1): `visibilitychange` and `closeRoom` on unmount. The spec now unmounts each test's view (`enableAutoUnmount`), because three views' listeners were still attached.

**Verified:**
- **S2:**
  - `lint`, `knip`, `check:size`, `check:colors`, `check:i18n`, `build` pass
  - `test:coverage` 1145 of 1145

**Review** (`code-review` on the diff, eight findings, all fixed):
1. The chat page didn't clear the open room when it unmounted, so messages arriving elsewhere were marked read. It now calls `closeRoom` on unmount.
2. A delayed read sent the newest message at send time. It now sends the newest shown when the read was asked for (`upTo`), and switching rooms sends the pending read at once (`flushReads`).
3. A list load could bring back a badge for a room whose read was still on its way. Such a room keeps its local count.
4. Socket messages that arrived while the list loaded were overwritten. The count is now the larger of the server's and the arrivals'.
5. Opening a room in a hidden tab read it. It now waits for the tab to become visible.
6. A read without a loaded message would mark the room's newest message. It now sends nothing.
7. Reading in one tab didn't clear the badge in another. The own `room:read` now clears it (direct chats only, as groups get no event).
8. A pending read could fire after a logout. `closeRoom` flushes, and `sendRead` sends nothing without a signed-in user.

RT2 commit: `50214c1`.

## 2026-12-10 – RT3: Cypress, docs and final verification

**Done:**
- New `cypress/e2e/chat-unread.cy.js` against the real backend on the seeded database, using the seed's direct chat of the admin and Felix:
  1. Felix's message gives the admin a badge "1", and it is still there after a reload.
  2. Opening the room sends `POST …/read` (201) and clears the badge.
  3. The admin's reply gets "Gelesen" live once Felix reads it, with an axe check of that view.
  4. After a reload there is still no badge, and the receipt is still there.
- **Fix from the review:** in a room without messages, `LEAST` skipped the NULL maximum and stored the client's `message_id` uncapped. Later messages with smaller ids would then never count as unread and would show "Gelesen". The query now keeps no marker in an empty room. New e2e test: "keeps no marker in an empty room, whatever id the client names".
- **Docs:**
  - `THESIS_ALIGNMENT.md`: F12 done, with the tests.
  - `FOLLOW_UP_PLAN.md`: G1 done, and struck in the order.
  - The root READMEs (en, de) have a feature row.
  - `backend/README.md`: the route and `room:read`.
  - The frontend READMEs: the new Cypress spec, and the list of specs that use the real backend.

**Verified:**
- **S1:** backend `tsc` and `lint:check` clean after the fix; `chat-read.e2e-spec.ts` 10 of 10.
- **S3:** Cypress on the preview build, Chromium: 103 of 103 (1 new).
- **S4:** `act`, every job:
  - backend-tests 786
  - backend-e2e 247, the empty-room test included
  - frontend-tests passed
  - frontend-e2e 103 of 103 in Chrome and in Edge
- **Review:** `code-review` on the RT3 diff found the empty-room bug above; nothing else.

**Open:** your manual check (section 2, last box).

RT3 commit: `e700c30`.

## 2026-12-10 – Manual check: the chat notifications

**Found by your manual check:** opening a chat left its notifications in the bell and in the sidebar's chat badge, even after a reload. Only "Alle gelesen" cleared them. P6 had left this out on purpose, because the notifications had no room reference. The decision is reversed (decisions log in the plan).

**Done:**
- **Two migrations:**
  - `20261210110000_chat_notification_reference`: `notifications.chat_room_id` and `chat_message_id`, with an index on `(user_id, chat_room_id)` and no foreign keys.
  - `20261210120000_read_old_chat_notifications`: the unread chat notifications without a reference start as read, like P2.
- **The chat notification:** `ChatMessagesService` passes the room and the message to `Notifier.notify` (`chat`), and `InAppNotifier` stores them.
- **`Notifier.markChatRead(userId, roomId, upTo | null)`:** `NotificationsService` marks the room's unread chat notifications up to the message, or all of them with null. It uses one `UPDATE … RETURNING`, then sends `notifications:read { notificationIds, unreadCount }` to the user's sockets.
- **`ChatRoomsService`:**
  - `markRead` calls it with the marker, also when the marker didn't move.
  - `leaveRoom` calls it with null, because a room that was left can't be opened any more.
  - A failure there is logged and doesn't fail the read or the leave.
- **`notificationStore`:**
  - `notifications:read` marks the loaded notifications read and takes the server's unread total.
  - If it arrives while a page is loading, the page is loaded again afterwards.

**Review** (`code-review` on the diff, five findings, all fixed):
1. Two tabs reading at once both found the same ids and reported them twice. Marking is now one atomic `UPDATE … RETURNING`.
2. A page load in flight could undo the event. The store now loads again after it.
3. The client guessed the count for ids it hadn't loaded. The server now sends the new unread total.
4. Older chat notifications had no reference and could never be read with their room. A migration starts them as read.
5. A room that was left kept its chat notifications unread. Leaving now reads them.

**Tests:**
- `notifications.service.spec.ts` (+2): marking and the event with the total, and nothing to mark.
- `chat-rooms.read.spec.ts` (+5): reading the notifications even when the marker didn't move, none without messages, a failure that doesn't fail the read, and the leave cases.
- `chat-read.e2e-spec.ts` (+3):
  - the notifications read up to the marker, and none for the sender
  - leaving reads them
  - the backfill migration
- `notificationStore.spec.js` (+2): the event with the total, and loading again after a read during a load.
- `chat-unread.cy.js`: the sidebar's chat badge and the bell, before and after a reload, before and after opening the room.

**Verified:**
- **S1:**
  - `lint:check`, `tsc`, `knip`, depcruise clean
  - `build` passes
  - unit tests 793 of 793
  - `test:e2e` 44 suites, 250 of 250
- **S2:**
  - `lint`, `knip`, `check:size`, `check:colors`, `check:i18n`, `build` pass
  - `test:coverage` 1147 of 1147
- **S3:** Cypress on the preview build (port 5174, as the dev servers used 5173), Chromium: 103 of 103.
- **S4:** `act` was not run again for this fix, because the dev servers for your check were running. The GitHub run of the PR covers it.
- **Your manual check** (2026-12-10) passed with the dev DB migrated: badges after a reload, "Gelesen" in a direct chat, nothing in a group, and the bell and the sidebar cleared on opening the chat.
