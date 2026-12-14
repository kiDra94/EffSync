---
description: Backing up and restoring the database and the uploaded files, a schedule, an off-site copy and the drill.
---

# Backup and restore

An installation holds two things worth keeping:

| What | Where | How to back it up |
|---|---|---|
| the database: users, tasks, grades, chats, notifications, **and the uploaded files** (submissions, documents, profile pictures) | volume `effsync_db-data` | `$COMPOSE run --rm backup` ([below](#the-database)) |
| the configuration with its secrets | `.env.prod` | copy it once and after each change, separately from the dumps |

The commands use `COMPOSE='docker compose -f docker-compose.prod.yml --env-file .env.prod'` and run in the repository folder.

## The database

```bash
$COMPOSE run --rm backup
```

- It writes `effsync-<UTC time>.dump` to `./backups` (`BACKUP_HOST_DIR`). The format is PostgreSQL's custom format, a full logical dump.
- The file is read back completely before it gets its final name: a broken run leaves no file that looks like a backup.
- Dumps older than `BACKUP_KEEP_DAYS` days (default 14) in that folder are deleted.
- The dumps belong to root and only root can read them: they hold password hashes and personal data.

## Files from older versions

Since the files moved into the database, the volume `effsync_uploads` stays empty. Only an installation that ran a version from before keeps those older files there. Check:

```bash
sudo docker run --rm -v effsync_uploads:/uploads:ro alpine ls -A /uploads
```

If it lists files, back them up with each dump:

```bash
sudo docker run --rm -v effsync_uploads:/uploads:ro -v "$PWD/backups:/backups" alpine \
  tar -C /uploads -czf "/backups/uploads-$(date -u +%Y%m%dT%H%M%SZ).tar.gz" .
```

The volume names start with the project name `effsync` from `docker-compose.prod.yml`; `docker volume ls` shows them.

## A schedule

With one backup a day, at most a day of data is lost. A cron file, e.g. `/etc/cron.d/effsync-backup`:

```text
# m  h  dom mon dow user command
30   2  *   *   *   root cd /opt/effsync && docker compose -f docker-compose.prod.yml --env-file .env.prod run --rm backup >> /var/log/effsync-backup.log 2>&1
```

With files from older versions ([above](#files-from-older-versions)), add a second line for them; `%` must be written `\%` in a crontab:

```text
40   2  *   *   *   root docker run --rm -v effsync_uploads:/uploads:ro -v /opt/effsync/backups:/backups alpine sh -c 'tar -C /uploads -czf /backups/uploads-$(date -u +\%Y\%m\%dT\%H\%M\%SZ).tar.gz . && find /backups -name "uploads-*.tar.gz" -mtime +14 -delete' >> /var/log/effsync-backup.log 2>&1
```

**Off the server:** a backup on the same disk doesn't survive the disk. Copy `./backups` to another place every day, e.g. with `rclone`, `restic` or `rsync` to a school server or cloud storage. The dumps hold personal data: encrypt them on the way and at the destination (`restic` does both).

**Check it:** look at the newest file's date and size now and then (`sudo ls -lh backups | tail`), or let [monitoring](./monitoring) do it.

## Restore

::: danger
A restore replaces the whole database with the dump. Everything written after the dump is lost.
:::

1. Stop the backend, so that nobody writes during the restore:
   ```bash
   $COMPOSE stop backend
   ```
2. Restore the database:
   ```bash
   $COMPOSE run --rm backup /scripts/restore.sh /backups/effsync-<time>.dump
   ```
   It shows the database and asks for its name (`effsync`) to confirm. The schema `public` is dropped with everything in it and recreated from the dump in one transaction: afterwards the database is the dump, or, after an error, unchanged.
3. Only with files from older versions: restore their archive of the same time.
   ```bash
   sudo docker run --rm -v effsync_uploads:/uploads -v "$PWD/backups:/backups:ro" alpine \
     sh -c 'rm -rf /uploads/* && tar -C /uploads -xzf /backups/uploads-<time>.tar.gz'
   ```
4. Start the backend of the same version as the dump. Its migrations must match the dump; a newer backend migrates it forward on start, an older one doesn't fit.
   ```bash
   $COMPOSE start backend
   ```
5. Sign in and open a few tasks and documents.

The steps were tried on a test installation: a document deleted after the dump was back after the restore, and its file downloaded.

## The drill

CI restores the seeded test database on every pull request (`backend/scripts/restore-drill.sh`) and compares schema, data and row counts. That proves the scripts, not your backups: restore one of your own dumps into a test installation once a term. On a second machine, follow [Moving to another server](./operating#moving-to-another-server) without changing the domain.

## Without Docker

The scripts work on a server without Docker too. They need the PostgreSQL 17 client tools (`PG_BINDIR` if another version comes first in the `PATH`):

```bash
cd backend
DATABASE_URL=postgresql://… BACKUP_DIR=/var/backups/effsync BACKUP_KEEP_DAYS=14 scripts/backup.sh
DATABASE_URL=postgresql://… scripts/restore.sh /var/backups/effsync/effsync-<time>.dump
```

Files from older versions are then in the folder `UPLOAD_DIR`.
