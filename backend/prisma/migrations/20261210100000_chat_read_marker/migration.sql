-- #160 RT1 (READ_TRACKING_GOALS.md P1): the newest message a membership has
-- read. A message id, not a time, so there are no clock or time-zone questions;
-- no foreign key, so deleting a message leaves the marker as it was
ALTER TABLE "chat_room_users" ADD COLUMN IF NOT EXISTS "last_read_message_id" INTEGER;

-- P2: until now the unread counts lived in the browser only, so every active
-- membership starts as read instead of showing all old messages as unread
UPDATE "chat_room_users" AS member
SET "last_read_message_id" = newest."message_id"
FROM (
  SELECT "room_id", MAX("message_id") AS "message_id"
  FROM "chat_messages"
  GROUP BY "room_id"
) AS newest
WHERE member."room_id" = newest."room_id"
  AND member."left_at" IS NULL
  AND member."last_read_message_id" IS NULL;
