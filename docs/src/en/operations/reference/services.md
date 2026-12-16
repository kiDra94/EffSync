---
description: The five services of docker-compose.prod.yml, their images, data, ports and health checks.
---

# Services

`docker-compose.prod.yml` starts these services. Only `frontend` has a port, by default on `127.0.0.1` only.

| Service | Image | Port | Data | Runs as |
|---|---|---|---|---|
| `db` | `postgres:17-alpine` | – | volume `effsync_db-data` | postgres |
| `backend` | built from `backend/` | – (3000 on the stack's network) | volume `effsync_uploads` (files of older versions only) | a user without root |
| `frontend` | built from `frontend/` | `EFFSYNC_BIND:EFFSYNC_PORT`, default `127.0.0.1:8080` | – | nginx without root |
| `docs` | built from `docs/` | – (8080 on the stack's network) | – | nginx without root |
| `backup` | `postgres:17-alpine` | – | writes to `BACKUP_HOST_DIR`, default `./backups` | root (only on demand: `run --rm backup`) |

The volume names start with the project name `effsync`; `docker volume ls` shows them.

## What the frontend forwards

| Path | Goes to |
|---|---|
| `/` | the app, static files |
| `/api/` | `backend` |
| `/socket.io/` | `backend`, the live connection (chat, notifications) |
| `/help/` | `docs`, the manuals and the help API |

## Health checks

`$COMPOSE ps` shows `healthy`, `starting` or `unhealthy`.

| Service | Healthy when |
|---|---|
| `db` | `pg_isready` answers |
| `backend` | `/api/health` answers 200 (after a start period of 60 s for the migrations) |
| `frontend` | nginx serves the app |
| `docs` | nginx serves `/help/` |

Docker restarts a container that stops (`restart: unless-stopped`), not one that is merely unhealthy.

## On every start of the backend

1. `prisma migrate deploy` applies the database migrations.
2. The base data is written: roles, permissions, and, while there is no Superuser, the first one from `INITIAL_SUPERUSER_*`.
3. The API, the live connection and the [scheduled jobs](./scheduled-jobs) start.
