---
description: Start, stop, restart, status, logs and a database shell of an EffSync installation.
owner: Operator (school IT)
lastChecked: 2026-12-15
---

# Start, stop and status

| Task | Command |
|---|---|
| Status and health of every service | `$COMPOSE ps` |
| Start, or apply a changed `.env.prod` | `$COMPOSE up -d` |
| Stop, keeping all data | `$COMPOSE down` |
| Restart one service | `$COMPOSE restart backend` |
| Follow a service's log | `$COMPOSE logs -f --tail=100 backend` (or `frontend`, `docs`, `db`) |
| Open a database shell | `$COMPOSE exec db psql -U effsync -d effsync` |
| Delete everything, **data included** | `$COMPOSE down -v` |

## Apply a changed configuration

```bash
$COMPOSE up -d
```

This recreates the services whose settings changed. `restart` would keep the old settings.

## After a reboot of the server

The services come back by themselves (`restart: unless-stopped`), as long as Docker starts at boot:

```bash
sudo systemctl enable docker
```

## Check

`$COMPOSE ps` shows every service `healthy` after about a minute. [Health and logs](../reference/health-and-logs) explains what each state and log line means.
