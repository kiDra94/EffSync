-- #160: the chat message a chat_message notification is about, so reading
-- the room reads its notifications too (the bell and the chat badge count
-- them). Older notifications have no reference and stay as they are; no
-- foreign keys, so deleting a room or a message leaves them as they were
ALTER TABLE "notifications" ADD COLUMN "chat_room_id" INTEGER;
ALTER TABLE "notifications" ADD COLUMN "chat_message_id" INTEGER;
CREATE INDEX "notifications_user_id_chat_room_id_idx" ON "notifications"("user_id", "chat_room_id");
