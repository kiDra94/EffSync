---
description: Update EffSync to a new version, and rebuild for the base images' security fixes.
owner: Operator (school IT)
lastChecked: 2026-12-15
---

# Update

## Install a new version

1. **Back up first.** The backend migrates the database on its first start, and migrations only go forward.
   ```bash
   $COMPOSE run --rm backup
   ```
2. Fetch the new version and rebuild:
   ```bash
   git pull
   $COMPOSE up -d --build
   ```
3. Check:
   - `$COMPOSE ps` shows every service `healthy`.
   - `$COMPOSE logs backend` shows the migrations and `Nest application successfully started`.
   - Sign in once.

If it doesn't work, [roll back](./rollback).

::: tip Short downtime
`up -d --build` builds first and only then replaces the containers. The app is away for the backend's start, usually under a minute. Users stay signed in.
:::

## Rebuild for security fixes

Once a month, even without a new version of EffSync, rebuild to get the security fixes of the base images (Node, nginx, PostgreSQL's minor versions):

```bash
$COMPOSE build --pull && $COMPOSE up -d
```

Afterwards `docker image prune` removes the old images.
