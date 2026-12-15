---
description: Start, stop, status, restart, update and rollback of an EffSync installation.
---

# Operating

All commands run in the repository folder on the server (e.g. `/opt/effsync`), with

```bash
COMPOSE='docker compose -f docker-compose.prod.yml --env-file .env.prod'
```

## Everyday commands

| Task | Command |
|---|---|
| Status and health | `$COMPOSE ps` |
| Start (or apply a changed `.env.prod`) | `$COMPOSE up -d` |
| Stop, keeping all data | `$COMPOSE down` |
| Restart one service | `$COMPOSE restart backend` |
| Logs | `$COMPOSE logs -f --tail=100 backend` (or `frontend`, `docs`, `db`) |
| Open a database shell | `$COMPOSE exec db psql -U effsync -d effsync` |
| Delete everything, **data included** | `$COMPOSE down -v` |

`restart: unless-stopped` brings the stack back after a reboot of the server, as long as Docker starts at boot (`systemctl enable docker`).

A changed `.env.prod` takes effect with `$COMPOSE up -d`, which recreates the services whose settings changed. `restart` keeps the old settings.

## Update

1. **Back up first** ([Backup and restore](./backup)): the backend migrates the database on its first start, and migrations only go forward.
   ```bash
   $COMPOSE run --rm backup
   ```
2. Fetch the new version and rebuild:
   ```bash
   git pull
   $COMPOSE up -d --build
   ```
3. Check: `$COMPOSE ps` shows every service healthy, and `$COMPOSE logs backend` shows the migrations and "Nest application successfully started". Sign in once.

Rebuild now and then even without a new version, to get the security fixes of the base images (Node, nginx, PostgreSQL's minor versions):

```bash
$COMPOSE build --pull && $COMPOSE up -d
```

::: tip Short downtime
`up -d --build` builds first and only then replaces the containers. The app is away for the backend's start, usually under a minute. Users stay signed in.
:::

## Rollback

If an update doesn't work:

1. Go back to the version that ran before: `git log --oneline` shows it, then `git checkout <commit>`.
2. If the new version had migrations (`backend/prisma/migrations/` changed between the two), the old backend doesn't fit the database any more. Restore the dump from step 1 of the update ([Restore](./backup#restore)).
3. `$COMPOSE up -d --build`.

Data written between the update and the rollback is lost with the restore. Return to the branch afterwards with `git checkout development` (or the branch you deploy).

## Moving to another server

1. On the old server: back up the database ([Backup and restore](./backup)), with the files of older versions if there are any, and copy `.env.prod` too.
2. On the new server: clone the repository, put `.env.prod` in place and start only the database: `$COMPOSE up -d db`.
3. Restore the dump there, then `$COMPOSE up -d --build`.
4. Point the domain and the reverse proxy to the new server.

`TWO_FACTOR_ENCRYPTION_KEY` must be the old one, or nobody's 2FA can be read. `POSTGRES_PASSWORD` may be new: the restore writes into the new database.
