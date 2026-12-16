---
description: Go back to the version that ran before an update, with the backup if the update migrated the database.
owner: Operator (school IT)
lastChecked: 2026-12-15
---

# Roll back an update

You need the backup that you made before the update ([Update](./update), step 1).

::: danger
If the update changed the database, the rollback restores the backup: everything written between the update and the rollback is lost.
:::

1. Find the version that ran before and go back to it:

   ```bash
   git log --oneline
   git checkout <commit>
   ```

2. Did the update bring migrations? Compare the two versions:

   ```bash
   git diff --stat <commit> <branch you deploy> -- backend/prisma/migrations
   ```

   If this lists nothing, go on with step 3. If it lists files, the old backend no longer fits the database, and the database goes back to the backup from before the update. Build the old version first, so that no newer backend starts in between and migrates the database forward again:

   ```bash
   $COMPOSE build
   $COMPOSE stop backend
   $COMPOSE run --rm backup /scripts/restore.sh /backups/effsync-<time>.dump
   ```

   The restore asks for the database's name (`effsync`) to confirm; [Restore a backup](./restore) explains it.

3. Start the old version:

   ```bash
   $COMPOSE up -d --build
   ```

4. Check: `$COMPOSE ps` shows every service `healthy`, and you can sign in.

When the problem is fixed, return to the branch you deploy (`git checkout development`, or yours) and [update](./update) again.
