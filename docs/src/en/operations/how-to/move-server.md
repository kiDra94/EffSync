---
description: Move an EffSync installation to another server with its data and configuration.
owner: Operator (school IT)
lastChecked: 2026-12-15
---

# Move to another server

1. **On the old server:** [back up](./backup), with the files of older versions if there are any, and copy the dump and `.env.prod` to the new server.
2. **On the new server:** clone the repository, put `.env.prod` and the dump in place, and start only the database:
   ```bash
   git clone <repository> /opt/effsync && cd /opt/effsync
   chmod 600 .env.prod && mkdir -p backups && sudo mv <dump> backups/
   $COMPOSE up -d db
   ```
3. [Restore](./restore) the dump there (step 2, and 3 for older files), then start everything:
   ```bash
   $COMPOSE up -d --build
   ```
4. Point the domain and the [reverse proxy](./reverse-proxy) to the new server.
5. Check: sign in, open a task and download a document. Then stop the old installation (`$COMPOSE down`), and keep it until the next backups run on the new one.

`TWO_FACTOR_ENCRYPTION_KEY` must stay the old one, or nobody's two-factor sign-in can be read. `POSTGRES_PASSWORD` may be new: the restore writes into the new database.
