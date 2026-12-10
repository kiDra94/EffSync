# Read Tracking Goals – EffSync

Issue #160, branch `160-read-tracking-in-the-chat` (from `development` at `53707ff`, which has the merged #158). Analysis date: 2026-12-10.

This file plans G1 in [FOLLOW_UP_PLAN.md](FOLLOW_UP_PLAN.md) (F12 in [THESIS_ALIGNMENT.md](THESIS_ALIGNMENT.md)): unread messages counted on the server, and a "gelesen" receipt in direct chats. The earlier plans and their logs stay unchanged. Progress is logged in [READ_TRACKING_PROGRESS.md](READ_TRACKING_PROGRESS.md), created in milestone RT1.

Status: **plan approved 2026-12-10, including the proposals P1–P6; RT1–RT3 done, manual check passed 2026-12-10 (P6 partly reversed, see the decisions log).**

## Summary

- Each membership remembers the newest message its user has read.
- `GET /chat-rooms` returns an `unread_count` per room, so the badges survive a reload and agree across devices.
- `POST /chat-rooms/:id/read` marks a room as read; the chat calls it when a room is opened and while it stays open.
- In a direct chat, the own newest message shows "Gelesen" once the other person has read it, live over the socket.
- Group rooms get the counts but no receipts (proposal P3).

## 1. Analysis

### 1.1 What exists

- **Schema:**
  - `chat_room_users` has the key `(room_id, user_id, joined_at)` and `left_at`. A rejoin makes a new row, so a new membership starts fresh.
  - `chat_messages.message_id` is an autoincrement; `created_at` is `Timestamp(6)` with `now()` as its default.
- **Backend** (`contexts/communication`):
  - `GET /chat-rooms` (`ChatRoomsService.findRoomsByUser` → `PrismaChatRoomRepository.findActiveOf`) returns the user's active rooms with their active members (`user_id`, `joined_at`, names) and the newest message.
  - `assertIsMember` checks an active membership (404 without the room, 403 without the membership).
  - `ChatRealtime` and `RealtimePublisher` send to a room's channel `chat_<id>`; every socket of a member is in all of its rooms' channels.
  - Each new message also creates a `chat_message` notification per member (`notifications` has no room reference).
- **Frontend:**
  - `chatStore.unreadByRoom` counts others' socket messages for rooms that aren't open, in this browser session only (decision K11, FE12). `selectRoom` clears a room's count.
  - `ChatRoomItem` shows the badge, `ChatWindow` the timeline (`utils/chat.js` `timeline`), `ChatMessage` one bubble; an own message shows its time at the end of a run.
  - The sidebar's chat badge counts unread `chat_message` notifications, not rooms.
- **Tests:**
  - Backend e2e: `chat-rooms`, `chat-links`, `chat-attachments` and `realtime-chat` specs.
  - No Cypress spec for the chat yet.

### 1.2 Thesis claims touched

- **F12** (future work, added by K11): becomes done.
- **T29** (live chat): unchanged, only extended.
- No thesis claim mentions read receipts.

### 1.3 Risks found

- **R1 Clocks:** `created_at` is set by the database, and a timestamp written from Node can differ (time zone of a `timestamp without time zone`). A read marker by time could miscount messages from the same second. Proposal P1 avoids this with the message id.
- **R2 The first deploy:** every existing membership starts without a read marker. Counting all old messages as unread would show large badges to everyone. Proposal P2 starts them as read.
- **R3 Privacy:** a group's read markers would tell every member who read what. Proposal P3 keeps receipts in direct chats only, and the API sends no group read markers.
- **R4 Many reads:** a busy room calling `read` on every message would flood the API. Proposal P4 debounces it.

## 2. Definition of done

- [x] `GET /chat-rooms` returns `unread_count` per room: others' messages after the user's read marker, or after joining when there is none. Own messages never count. One query for all rooms, no N+1. (e2e)
- [x] `POST /chat-rooms/:id/read` moves the requester's marker to the room's newest message; 404 for an unknown room, 403 without an active membership; the marker never moves backwards. (e2e)
- [x] Leaving and rejoining starts a new membership without a marker. (e2e)
- [x] After a read, the room's channel gets `room:read { roomId, userId, messageId }` in direct chats only. In direct chats `GET /chat-rooms` includes the other member's marker; group rooms include none. (e2e, unit)
- [x] The migration starts every existing active membership at its room's newest message. (migration e2e)
- [x] The badges start from `unread_count` after a reload; opening a room clears its badge and calls `read`; new messages in the open room are marked read, debounced. (unit, component)
- [x] In a direct chat, the own newest message read by the other person shows "Gelesen", live after `room:read`. (component)
- [x] Cypress: a badge survives a reload and is gone after opening the room and reloading.
- [x] de and en texts; Swagger describes the route and the fields.
- [x] CI is green: backend lint, build, unit and e2e tests; the frontend jobs and Cypress in Chrome and Edge, run locally with `act`.
- [x] `THESIS_ALIGNMENT.md` (F12 done), `FOLLOW_UP_PLAN.md` (G1 done), `FRONTEND_GOALS.md` is left as it was (K11 stays as history); the READMEs where they describe the chat.
- [x] Your manual check: two users in two browsers; the badge after a reload, "Gelesen" in a direct chat, nothing in a group.

## 3. Constraints

- Tests use the test DB only (`effsync_test`, port 5433, backend `.env.test` on 3001). `migrate reset` and e2e only with `PRISMA_USER_CONSENT_FOR_DANGEROUS_AI_ACTION="Yes, reset effsync_test"`.
- The migration runs on the dev DB only when you start the app; I don't apply it there.
- `thesis/` is read-only.
- English in code, docs and git; German UI texts with English translations.

## 4. Milestones

### Standard checks

- **S1 Backend:** `lint:check`, `tsc`, `knip`, depcruise, `build`, unit tests, `test:e2e`.
- **S2 Frontend:** `lint`, `knip`, `check:size`, `check:colors`, `check:i18n`, `build`, `test:coverage`.
- **S3 Cypress:** the preview build against the backend on the test DB, in Chromium.
- **S4 `act`:** all jobs, `frontend-e2e` in both browsers.

### Milestones

- [x] **RT1: Read markers in the API** (proposals P1–P3, P5)
  - Migration: `chat_room_users.last_read_message_id INT NULL`, filled for active memberships with their room's newest message.
  - Repository: `unreadCounts(userId)` as one grouped query, `markRead(roomId, userId)` (only forwards), and the other member's marker in a direct room's member list.
  - `ChatRoomsService.findRoomsByUser` merges the counts; `markRead` checks the membership and returns `{ room_id, last_read_message_id }`.
  - `POST /chat-rooms/:id/read`, and `room:read` to the room's channel for direct chats.
  - Swagger for the route and the fields.
  - **Done when:** the first five points of section 2 pass; S1 green.
- [x] **RT2: Badges and "Gelesen" in the chat** (proposals P3, P4, P6)
  - `chatStore`: the badges from `unread_count` on every room list load; `markRead(roomId)` debounced; `room:read` updates the member's marker.
  - `ChatView`/`useChat`: read on opening a room, on a new message in the open room while the tab is visible, and when the tab becomes visible again.
  - `ChatWindow`/`ChatMessage`: "Gelesen" under the own newest message the other person has read, in direct chats.
  - de and en texts.
  - **Done when:** points 6, 7 and 9 of section 2 pass; S2 green.
- [x] **RT3: Cypress, docs and final verification**
  - A new spec `chat-unread.cy.js` against the real backend: a message from another user, the badge before and after a reload, opening the room clears it, and it stays cleared after a reload.
  - Docs: `THESIS_ALIGNMENT.md` F12, `FOLLOW_UP_PLAN.md` G1, the READMEs.
  - **Done when:** every box in section 2 is ticked except your manual check; S1–S4 green.

## 5. Workflow per milestone

Run with the `loop` skill, one milestone after the other:

1. **Tests first.** New tests fail before the change, or are characterization tests of behavior that must stay.
2. **Implement** the steps.
3. **Verify every "Done when" point**, including the standard checks. If one fails, fix it and verify again.
4. **Review:** the `code-review` skill on the milestone's diff. Fix the findings in the same milestone, or as a small `#160: fix: …` commit after it.
5. **Log it** in READ_TRACKING_PROGRESS.md: date and milestone, Done (commit hashes), Verified (commands and numbers), Learned, Failed or open.
6. **Tick the checkbox** in this file.
7. **Commit like a human:** `#160: <type>: <description>`, no trailers. Never push.
8. **Next milestone.**

**Stop and ask** when a milestone hits a decision this file doesn't cover, a "Done when" can't be met, or a test contradicts the thesis.

## Proposals (approved 2026-12-10)

- **P1 The read marker is a message id, not a time.**
  - The issue and G1 say `last_read_at`. I propose `last_read_message_id INT NULL` on `chat_room_users` instead.
  - Message ids only grow, so "unread" is `message_id > last_read_message_id`, and "read by the other person" is `their marker >= my message's id`. There are no clock or time-zone questions (R1), and no tie within the same second.
  - `read` moves the marker to the room's newest message at that moment, never backwards (`GREATEST`).
  - Without a marker (a new membership), others' messages since `joined_at` count; both times come from the database's `now()`.
  - No foreign key to `chat_messages`, so deleting a message never touches the marker; a deleted message simply no longer counts.
- **P2 The first deploy starts as read.** The migration sets the marker of every active membership to its room's newest message, so nobody sees a pile of old messages as unread. Until now the counts lived in the browser only, so nothing is lost.
- **P3 "Gelesen" in direct chats only** (the issue's open decision).
  - A group shows the counts but no receipts, so nobody learns who read what.
  - The API follows suit: the member list of a group room carries no markers, and `room:read` goes out only for direct chats. The receipt isn't just hidden in the UI.
  - A direct chat is a room with a `direct_chat_hash`. Only the other member's marker is shown, as "Gelesen" under the own newest message they have read. A single tick per message would be noise.
- **P4 When the chat calls `read`.**
  - When a room is opened, at once.
  - When a message arrives in the open room while the tab is visible, debounced: at most one call every 3 seconds, the last one always sent.
  - When the tab becomes visible again with a room open.
  - A failed `read` is not shown; the next one catches up, and the badge is correct after the next load either way.
- **P5 `unread_count` in one query.**
  - A grouped raw query over the user's active memberships joined with `chat_messages`: others' messages (`user_id IS DISTINCT FROM` the user) after the marker, or after `joined_at` without one. Rooms without unread messages are missing from the result and count 0.
  - It uses the existing index `(room_id, created_at)` and the primary key; no new index unless the e2e timing says so.
- **P6 Not in scope.**
  - ~~The sidebar's chat badge stays on the `chat_message` notifications: they have no room reference, so reading a room can't mark them. Joining the two would be a separate change.~~ Changed after your manual check, see the decisions log.
  - No "gelesen" per member in groups (P3), no typing or online status changes.
  - The thesis has no claim on receipts, so no thesis text is touched.

## Decisions log

- 2026-12-10: plan approved with P1–P6. P1: the read marker is `last_read_message_id`, not `last_read_at`. P3: "Gelesen" in direct chats only, the issue's open decision.

- 2026-12-10 (RT1 review, decided alone):
  - `POST /chat-rooms/:id/read` takes an optional `message_id`, the newest message the client has shown. Without it, the marker moves to the room's newest message; either way it is capped at the room's newest. A message saved just before the call is then not marked read unseen.
  - `room:read` is sent only when the marker moved.
  - Leaving between the checks and the update answers 403.
  - Without a marker, messages count from `created_at >= joined_at`.
- **Known limitation (accepted):** message ids come from a sequence. Two messages sent at almost the same moment can commit in the other order (101 before 100). If a read lands between the two commits, the marker passes 100 before it is visible, so 100 never counts as unread. The window is a few milliseconds, so it stays as it is; a fix would need a commit-ordered column.

- 2026-12-10 (your manual check): opening a chat left its notifications in the bell and the sidebar's chat badge, even after a reload, so P6's first point is reversed:
  - `notifications` gets `chat_room_id` and `chat_message_id` (migration `20261210110000_chat_notification_reference`).
  - Reading a room marks its chat notifications up to the marker as read, in one `UPDATE … RETURNING`. The user's sockets get `notifications:read { notificationIds, unreadCount }`.
  - Leaving a room reads all of its chat notifications.
  - The chat notifications from before the reference start as read (migration `20261210120000_read_old_chat_notifications`), like P2.

## Open questions

None.
