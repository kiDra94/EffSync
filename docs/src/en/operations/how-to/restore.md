---
description: Restore the database (and the files of older versions) from a backup, and practise it on a test installation.
owner: Operator (school IT)
lastChecked: 2026-12-15
---

# Restore a backup

::: danger
A restore replaces the whole database with the dump. Everything written after the dump is lost.
:::

## Restore

1. Stop the backend, so that nobody writes during the restore:
   ```bash
   $COMPOSE stop backend
   ```
2. Restore the database:
   ```bash
   $COMPOSE run --rm backup /scripts/restore.sh /backups/effsync-<time>.dump
   ```
   It shows the database and asks for its name (`effsync`) to confirm. The restore runs in one transaction: afterwards the database is the dump, or, after an error, unchanged.
3. Only with [files from older versions](./backup#files-from-older-versions): restore their archive of the same time.
   ```bash
   sudo docker run --rm -v effsync_uploads:/uploads -v "$PWD/backups:/backups:ro" alpine \
     sh -c 'rm -rf /uploads/* && tar -C /uploads -xzf /backups/uploads-<time>.tar.gz'
   ```
4. Start the backend. It must be the same version as the dump, or newer: a newer backend migrates the dump forward on start, an older one doesn't fit. To go back to an older version after an update, follow [Roll back an update](./rollback) instead, which builds the old version before the restore.
   ```bash
   $COMPOSE start backend
   ```
5. Check: sign in, open a few tasks and download a document.

If the key changed since the dump, nobody's two-factor sign-in works after the restore: put the old `TWO_FACTOR_ENCRYPTION_KEY` back ([Reset two-factor sign-in](./reset-2fa#the-key-is-lost) if it is lost).

## Practise on a test installation

CI restores the seeded test database on every pull request, which proves the scripts, not your backups. Once a term, restore one of your own dumps on a second machine:

1. Set up EffSync there with the same `.env.prod`, but another `PUBLIC_URL` ([Move to another server](./move-server), steps 2 and 3).
2. Restore the newest dump as above.
3. Sign in with your own account and compare a few tasks and documents with the live installation.

## Without Docker

```bash
cd backend
DATABASE_URL=postgresql://… scripts/restore.sh /var/backups/effsync/effsync-<time>.dump
```
