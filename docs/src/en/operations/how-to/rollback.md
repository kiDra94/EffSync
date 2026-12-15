---
description: Go back to the version that ran before an update, with the backup if the update migrated the database.
owner: Operator (school IT)
lastChecked: pending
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
   If this lists files, the old backend no longer fits the database: [restore](./restore) the backup from before the update.
3. Start the old version:
   ```bash
   $COMPOSE up -d --build
   ```
4. Check: `$COMPOSE ps` shows every service `healthy`, and you can sign in.

When the problem is fixed, return to the branch you deploy (`git checkout development`, or yours) and [update](./update) again.
