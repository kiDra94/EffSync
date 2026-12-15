---
description: Who the operations manual is for, its four parts, and where to start.
---

# Operations manual

This manual is for whoever runs EffSync on a server: the school's IT, or the Superuser who acts as operator. It covers the installation with Docker Compose, which is the supported way to run EffSync in production.

It has four parts, each for a different need ([Diátaxis](https://diataxis.fr/)):

| Part | Read it when | Pages |
|---|---|---|
| **Tutorial** | you install EffSync for the first time | [First installation](./tutorial/first-installation) |
| **How-to guides** | you have a task to do: a backup, an update, a lost authenticator | [Runbooks](./how-to/), each with its owner and the day it was last walked through |
| **Reference** | you need a fact: a variable, a route, a limit, a function | [Configuration](./reference/configuration), [services](./reference/services), [scheduled jobs](./reference/scheduled-jobs), [rate limits](./reference/rate-limits), [health and logs](./reference/health-and-logs), [help API](./reference/help-api), the [REST API](./reference/api/) and the [code](./reference/code/) |
| **Explanation** | you want to understand how and why | [Architecture](./explanation/architecture), [security model](./explanation/security-model), [backups](./explanation/backups) |

## In short

```text
browser ──HTTPS──▶ your reverse proxy ──HTTP──▶ frontend (nginx, :8080) ──▶ backend ──▶ db
```

Five services from `docker-compose.prod.yml`, one port on `127.0.0.1`, everything else on the stack's own network. The database holds all data, the uploaded files included. [Architecture](./explanation/architecture) explains the rest.

Most commands in this manual run in the repository folder on the server (e.g. `/opt/effsync`), with

```bash
COMPOSE='docker compose -f docker-compose.prod.yml --env-file .env.prod'
```
