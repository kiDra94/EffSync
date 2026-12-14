---
description: What runs where in an EffSync installation, and where to find each task of running it.
---

# Operations manual

This manual is for whoever runs EffSync on a server: the school's IT or the Superuser who acts as operator. It covers the installation with Docker Compose, which is the supported way to run EffSync in production.

| Page | What it covers |
|---|---|
| [Setup](./setup) | requirements, configuration, the first start, the reverse proxy, mail and Google sign-in |
| [Operating](./operating) | start, stop, status, update and rollback |
| [Backup and restore](./backup) | database dumps, the uploaded files, a schedule, restoring, the drill |
| [Security](./security) | network, secrets, accounts, rate limits, headers, sessions, data protection |
| [Monitoring and logs](./monitoring) | the health check, logs, what to watch |
| [Troubleshooting](./troubleshooting) | known problems and their fixes |
| [Manuals and help API](./help) | the manuals' container and its API |

## What runs where

`docker-compose.prod.yml` starts five services. Only `frontend` has a port, and by default only on `127.0.0.1`:

```text
browser ──HTTPS──▶ your reverse proxy ──HTTP──▶ frontend (nginx, :8080)
                    (TLS, certificate)            ├─ /           the app (static files)
                                                  ├─ /api/       ──▶ backend (:3000) ──▶ db (:5432)
                                                  ├─ /socket.io/ ──▶ backend (live chat, notifications)
                                                  └─ /help/      ──▶ docs (:8080, the manuals)
```

| Service | Image | Data | Purpose |
|---|---|---|---|
| `db` | `postgres:17-alpine` | volume `effsync_db-data` | the database, uploaded files included |
| `backend` | built from `backend/` | volume `effsync_uploads` (files of older versions only; uploads are in the database) | the API, Socket.IO and the scheduled jobs. On every start it applies the database migrations and writes the base data (roles, permissions, and once the first Superuser) |
| `frontend` | built from `frontend/` | – | nginx: the app, and the forwarding of `/api/`, `/socket.io/` and `/help/` |
| `docs` | built from `docs/` | – | the manuals under `/help/` and the help API (optional: without it the app runs, only `/help/` answers 502) |
| `backup` | `postgres:17-alpine` | writes to `./backups` | started on demand only (`run --rm backup`), for dumps and restores |

All containers except `db` and `backup` run without root. The database and the backend have no published port: only the containers on the stack's network reach them.

## Scheduled jobs

The backend runs these itself; there is nothing to set up in cron for them:

| When | What |
|---|---|
| every day at 08:00 | reminders (mail and notification) to the assignees of tasks due in the next three days |
| every hour | open tasks past their deadline are locked, and their assignees get a mail and a notification |
| every day at 07:00 Vienna time | the e-mail digest of unread notifications (daily or weekly, as each user chose) |
| every day at 03:00 | expired sign-in sessions are deleted |

The times follow the backend's time zone, `TZ` in `.env.prod` (default `Europe/Vienna`). Backups are not among these jobs: schedule them yourself ([Backup and restore](./backup#a-schedule)).
