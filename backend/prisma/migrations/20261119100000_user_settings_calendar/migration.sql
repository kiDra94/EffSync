-- #147 FE16 (decision K15): the calendar's settings per user, on the server
-- like the theme and the language: hide completed tasks, only my tasks,
-- lessons shown by default, and the time grid's start hour (0 to 12)
-- AlterTable
ALTER TABLE "user_settings" ADD COLUMN "calendar_hide_completed" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN "calendar_only_mine" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN "calendar_show_lessons" BOOLEAN NOT NULL DEFAULT true,
ADD COLUMN "calendar_day_start" SMALLINT NOT NULL DEFAULT 7;
