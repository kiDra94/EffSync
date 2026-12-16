---
description: The jobs the backend runs on a schedule by itself, and when.
---

# Scheduled jobs

The backend runs these itself; there is nothing to set up in cron for them.

| When | What |
|---|---|
| every day at 08:00 | reminders (mail and notification) to the assignees of tasks due in the next three days |
| every hour | open tasks past their deadline are locked, and their assignees get a mail and a notification |
| every day at 07:00 Vienna time | the e-mail digest of unread notifications (daily or weekly, as each user chose) |
| every day at 03:00 | expired sign-in sessions are deleted |

The times follow the backend's time zone, `TZ` in `.env.prod` (default `Europe/Vienna`), except the digest, which always runs at 07:00 Vienna time.

Backups are not among these jobs: [schedule them yourself](../how-to/backup#schedule-it).
