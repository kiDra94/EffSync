-- #147 FE4 (decision L2): the UI language per user (de or en); NULL until the
-- user chooses, so a language picked before the first login can still be kept
-- AlterTable
ALTER TABLE "user_settings" ADD COLUMN "language" VARCHAR(5);
