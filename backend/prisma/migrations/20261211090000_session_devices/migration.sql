-- #165: sessions with a stable id, their start, their last use and the device.
-- Existing rows get a fresh id and "now"; their device stays unknown.
ALTER TABLE "refresh_tokens"
  ADD COLUMN "session_id" UUID NOT NULL DEFAULT gen_random_uuid(),
  ADD COLUMN "created_at" TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  ADD COLUMN "last_used_at" TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  ADD COLUMN "device" VARCHAR(60);

-- CreateIndex
CREATE INDEX "refresh_tokens_session_id_idx" ON "refresh_tokens"("session_id");
