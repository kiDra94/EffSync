---
description: The health route, where the logs are, and what the backend's log lines mean.
---

# Health and logs

## The health route

```http
GET /api/health
```

| Answer | Meaning |
|---|---|
| `200 {"status":"ok"}` | the backend and its database answer |
| `503` | the database doesn't answer |

It needs no sign-in and tells nothing about users or versions. Each container's own health check is in [Services](./services#health-checks).

## Where the logs are

Every service logs to standard output, and Docker keeps it:

```bash
$COMPOSE logs -f --tail=200 backend
$COMPOSE logs --since 1h frontend
```

Without a limit Docker keeps the logs until the container is removed: [Set up monitoring](../how-to/monitoring#limit-the-logs) limits them.

## The backend's log

| Line | Meaning |
|---|---|
| `Nest application successfully started` | the start after the migrations went through |
| `Email sent successfully: <id> to <address>` | a mail left |
| `Found <n> tasks with upcoming deadlines` | the reminder job of 08:00 ran |
| `<n> abgelaufene Sitzungen gelöscht` | the nightly session cleanup ran |
| `ERROR` lines | something failed; mail errors name the SMTP server's answer |

## nginx's log

`$COMPOSE logs frontend` has one line per request, with the client's address as your proxy forwarded it and the status, e.g. `429` for a request over a [rate limit](./rate-limits).

## What the logs hold

E-mail addresses (of sent mails) and client addresses: personal data. Keep them short and don't copy them elsewhere.
