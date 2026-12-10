-- #160 (review): chat notifications from before the room reference can't be
-- read by opening their room, so, like the read markers (P2), the deploy
-- starts them as read; the sidebar's chat badge counts them otherwise
UPDATE "notifications"
SET "is_read" = true
WHERE "type" = 'chat_message'
  AND "chat_room_id" IS NULL
  AND "is_read" IS NOT TRUE;
