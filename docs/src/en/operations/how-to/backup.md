---
description: Back up the database by hand and on a schedule, with the files of older versions, and copy the backups off the server.
owner: Operator (school IT)
lastChecked: 2026-12-15
---

# Back up

A backup is a dump of the database, which holds the uploaded files too. Keep `.env.prod` as well, separately: copy it once and after every change. [Backups](../explanation/backups) explains what is in a dump and why.

## By hand

```bash
$COMPOSE run --rm backup
sudo ls -lh backups | tail -3
```

The newest `effsync-<UTC time>.dump` is the backup. Dumps older than `BACKUP_KEEP_DAYS` days (default 14) are deleted in the same run.

## Files from older versions

Only an installation that ran a version from before the files moved into the database keeps files in the volume `effsync_uploads`. Check once:

```bash
sudo docker run --rm -v effsync_uploads:/uploads:ro alpine ls -A /uploads
```

If this lists nothing, skip this section. If it lists files, back them up with each dump:

```bash
sudo docker run --rm -v effsync_uploads:/uploads:ro -v "$PWD/backups:/backups" alpine \
  tar -C /uploads -czf "/backups/uploads-$(date -u +%Y%m%dT%H%M%SZ).tar.gz" .
```

## Schedule it

With one backup a day, at most a day of data is lost. Create `/etc/cron.d/effsync-backup`:

```text
# m  h  dom mon dow user command
30   2  *   *   *   root cd /opt/effsync && docker compose -f docker-compose.prod.yml --env-file .env.prod run --rm backup >> /var/log/effsync-backup.log 2>&1
```

With files from older versions, add a second line; `%` must be written `\%` in a crontab:

```text
40   2  *   *   *   root docker run --rm -v effsync_uploads:/uploads:ro -v /opt/effsync/backups:/backups alpine sh -c 'tar -C /uploads -czf /backups/uploads-$(date -u +\%Y\%m\%dT\%H\%M\%SZ).tar.gz . && find /backups -name "uploads-*.tar.gz" -mtime +14 -delete' >> /var/log/effsync-backup.log 2>&1
```

The next morning, check that a new dump is there and `/var/log/effsync-backup.log` shows no error.

## Copy it off the server

A backup on the same disk doesn't survive the disk. Copy `./backups` to another place every day, e.g. with `restic`, `rclone` or `rsync` to a school server or cloud storage. The dumps hold personal data: encrypt them on the way and at the destination (`restic` does both).

## Check it

- Now and then: the newest file's date and size (`sudo ls -lh backups | tail`), here and at the off-site copy. [Monitoring](./monitoring) can do this for you.
- Once a term: [restore a dump into a test installation](./restore#practise-on-a-test-installation).

## Without Docker

The scripts also run on a server without Docker, with the PostgreSQL 17 client tools (`PG_BINDIR` if another version comes first in the `PATH`):

```bash
cd backend
DATABASE_URL=postgresql://… BACKUP_DIR=/var/backups/effsync BACKUP_KEEP_DAYS=14 scripts/backup.sh
```

Files from older versions are then in the folder `UPLOAD_DIR`.
