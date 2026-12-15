---
description: The health check, the containers' state, the logs and what to watch over time.
---

# Monitoring and logs

## Health

`GET /api/health` answers `200 {"status":"ok"}` when the backend and its database answer, and `503` when the database doesn't. It needs no sign-in and tells nothing about users or versions.

```bash
curl -fsS https://effsync.schule.at/api/health
```

Point an uptime monitor at it (e.g. Uptime Kuma, or the school's monitoring), every minute, and at `https://effsync.schule.at/` for the app itself.

Each container has its own health check. `$COMPOSE ps` shows `healthy`, `starting` or `unhealthy`:

| Service | Healthy when |
|---|---|
| `db` | `pg_isready` answers |
| `backend` | `/api/health` answers 200 (after a start period of 60 s for the migrations) |
| `frontend` | nginx serves the app |
| `docs` | nginx serves `/help/` |

Docker restarts a container that stops (`restart: unless-stopped`), not one that is merely unhealthy. An `unhealthy` service needs a look at its logs.

## Logs

All services log to standard output; Docker keeps it:

```bash
$COMPOSE logs -f --tail=200 backend
$COMPOSE logs --since 1h frontend
```

What the backend's log tells:

| Line | Meaning |
|---|---|
| `Nest application successfully started` | the start after the migrations went through |
| `Email sent successfully: <id> to <address>` | a mail left |
| `Found <n> tasks with upcoming deadlines` | the reminder job of 08:00 ran |
| `<n> abgelaufene Sitzungen gelöscht` | the nightly session cleanup ran |
| `ERROR` lines | something failed; mail errors name the SMTP server's answer |

nginx's access log (`$COMPOSE logs frontend`) has one line per request, with the client's address as your proxy forwarded it.

**Limit the logs' size.** Docker's default log driver keeps everything until the container is removed. Set a limit for all containers in `/etc/docker/daemon.json` and restart Docker:

```json
{
  "log-driver": "json-file",
  "log-opts": { "max-size": "10m", "max-file": "5" }
}
```

The setting applies to containers created afterwards: `$COMPOSE up -d --force-recreate`. The logs hold e-mail addresses and client addresses, which is another reason to keep them short.

## What to watch

| What | How | Why |
|---|---|---|
| the health route | uptime monitor | the app is down |
| disk space | `df -h`, `docker system df` | the database grows with every upload; dumps, images and logs grow too; a full disk stops the database |
| the newest backup | its date in `./backups` and at the off-site copy | a backup job can fail silently |
| mail | an `ERROR` from the mail service in the log, or users who get no mails | expired SMTP password, blocked sender |
| `429` in nginx's log | `$COMPOSE logs frontend \| grep ' 429 '` | the rate limits are too tight for your network ([Security](./security#rate-limits)) |

`docker system prune` removes old images after updates; it leaves volumes alone, so the data stays.
