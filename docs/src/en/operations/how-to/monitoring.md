---
description: Point an uptime monitor at EffSync, limit the size of the logs, and know what to watch.
owner: Operator (school IT)
lastChecked: 2026-12-15
---

# Set up monitoring

## An uptime monitor

Point an uptime monitor (e.g. Uptime Kuma, or the school's monitoring) at two addresses, every minute:

- `https://effsync.schule.at/api/health`: `200` when the backend and its database answer, `503` when the database doesn't.
- `https://effsync.schule.at/`: the app itself.

Both need no sign-in.

## Limit the logs

Docker's default log driver keeps everything until a container is removed. The logs hold e-mail and client addresses, so keep them short. In `/etc/docker/daemon.json`:

```json
{
  "log-driver": "json-file",
  "log-opts": { "max-size": "10m", "max-file": "5" }
}
```

Then restart Docker and recreate the containers, since the setting applies only to new ones:

```bash
sudo systemctl restart docker
$COMPOSE up -d --force-recreate
```

Check that the backend's container has the limit:

```bash
docker inspect --format '{{.HostConfig.LogConfig}}' $($COMPOSE ps -q backend)
```

The answer contains `max-size:10m`.

## What to watch

| What | How | Why |
|---|---|---|
| the health route | the uptime monitor | the app is down |
| disk space | `df -h`, `docker system df` | the database grows with every upload, and dumps, images and logs grow too; a full disk stops the database |
| the newest backup | its date in `./backups` and at the off-site copy | a backup job can fail silently |
| mail | an `ERROR` from the mail service in the backend's log, or users who get no mails | an expired SMTP password, a blocked sender |
| `429` in nginx's log | `$COMPOSE logs frontend \| grep ' 429 '` | the rate limits are too tight for your network ([Adjust the rate limits](./rate-limits)) |

[Health and logs](../reference/health-and-logs) lists the containers' health checks and the log lines worth knowing.

`docker system prune` removes old images after updates. It leaves volumes alone, so the data stays.
