# Docker Progress – EffSync

Log of issue #173 (plan: [DOCKER_GOALS.md](DOCKER_GOALS.md)).

## 2026-12-11 – DK1: Backend for production

**Done:**
- `GET /api/health` (D7):
  - `HealthController` with the `DatabaseHealth` port and `PrismaDatabaseHealth` (`SELECT 1`), in the new `HealthModule`
  - public, `@SkipThrottle`, 200 `{ status: "ok" }` or 503; Swagger tag "Health Check"
- `TRUST_PROXY` (D6): `trustProxyHops()` reads the number of proxies (default 1) and refuses anything else; `app.setup.ts` uses it in production.
- Production bootstrap (D4), `node dist/src/bootstrap`:
  - `bootstrapBaseData()` creates the missing permissions and roles (in the seed's order, so a new server's role IDs match it), each new role with its defaults, and the first Superuser while nobody has that role
  - it never deletes or changes a row, and runs under an advisory lock (173)
  - `readInitialSuperuser()` reads `INITIAL_SUPERUSER_USERNAME`, `_EMAIL`, `_PASSWORD` (and optional `_FIRSTNAME`, `_LASTNAME`): all three or none, with the app's own length rules, and not the example password
- The permission list moved from `prisma/seed.ts` to `identity-access/domain/permission-catalog.ts` (`PERMISSIONS`), which the seed and the bootstrap share.
- `prisma` and `dotenv` moved to `dependencies` (the container runs `prisma migrate deploy`; `main.ts` imports `dotenv`). npm 11 rewrote the lockfile's dev flags and dropped the optional `@emnapi` wasm fallbacks, which no supported platform installs.

**Tests:**
- Unit:
  - `permission-catalog.spec.ts` (names unique, every role default listed, flags)
  - `initial-superuser.spec.ts` (none, all, partial, invalid values, the example password)
  - `trust-proxy.spec.ts`
  - `health.controller.spec.ts`
- e2e:
  - `production-bootstrap.e2e-spec.ts` runs on its own database `effsync_bootstrap_test`, migrated from scratch: first run, role order, a second run that changes nothing and keeps a removed role permission, a taken username or e-mail, no configured Superuser
  - `health.e2e-spec.ts`

**Verified:**
- backend `lint:check`, `knip`, `depcruise`, the context cycles, `tsc` and `build` green
- unit 885, e2e 277 green
- the dev seed runs with the shared list (against the test database)

**Review:** the `code-review` run stopped at the usage limit; the diff was read by hand without findings. The full review runs in DK4 over all of #173.

## 2026-12-11 – DK2: Images

**Done:**
- `backend/Dockerfile`:
  - built in stages on `node:22-bookworm-slim` with OpenSSL: `build` (`npm ci`, `prisma generate`, `nest build`), `deps` (`npm ci --omit=dev` with the generated client), `runtime`
  - the runtime holds `dist`, the runtime packages, the schema and the migrations; no seeds, tests or `.env`
  - runs as `node` (1000); the `uploads` folder belongs to it
  - health check on `/api/health`, with `X-Forwarded-Proto: https`, as the app redirects plain HTTP in production
- `backend/docker-entrypoint.sh`: `prisma migrate deploy`, `node dist/src/bootstrap`, then `exec node dist/src/main`; a failing step stops the container.
- `frontend/Dockerfile`:
  - `npm ci` without the Cypress and Playwright browsers
  - `npm run build` with `VITE_API_URL=/api` and an empty `VITE_WS_URL` (same origin)
  - then `nginxinc/nginx-unprivileged:1.27-alpine` (user 101, port 8080) with a health check
- `frontend/nginx.conf`:
  - `/api/` and `/socket.io/` (WebSocket upgrade, 1 h read timeout) go to `backend:3000`, passing on the outer proxy's `X-Forwarded-Proto` and `X-Forwarded-For`
  - Docker's DNS is asked again every 10 s, so a recreated backend container is found
  - `/assets/` is cached for a year; `index.html`, `sw.js` and the manifest (now as `application/manifest+json`) get `no-cache`
  - every other path is the SPA's `index.html`; uploads up to 26 MB; no nginx version in the headers
- `.dockerignore` for both: no `node_modules`, `.env*`, test output, uploads or backups.

**Found while building:** npm 11 had rewritten `backend/package-lock.json` in DK1 and dropped the optional `@emnapi` packages; npm 10 (Node 22, the image, CI) then refused `npm ci`. The lockfile is now made with npm 10: only the dev flags of `prisma`, `dotenv` and their packages change.

**Verified:**
- both images build (backend 590 MB, of which Prisma's CLI and engines are about 170 MB; frontend 50 MB)
- `id -u` gives 1000 and 101
- no `.env`, spec, seed or dev package in the images (TypeScript comes with Prisma)
- no secret-looking value in `docker history`
- the frontend container alone:
  - `/` and `/tasks/42` are `index.html` with `no-cache`; an asset has a year's cache; a missing asset is 404
  - `/api/health` without a backend is 502
  - `nginx -t` passes without a backend

## 2026-12-11 – DK3: Compose

**Done:**
- `docker-compose.prod.yml` (project name `effsync`):
  - `db` (`postgres:17-alpine`, volume `db-data`, health check, no port)
  - `backend` (waits for a healthy `db`; volume `uploads` at `/app/uploads`; no port)
  - `frontend` (waits for a healthy `backend`; the only port, `${EFFSYNC_BIND:-127.0.0.1}:${EFFSYNC_PORT:-8080}`)
  - all three `restart: unless-stopped`
  - the backend gets only the variables it needs, named one by one: `DATABASE_URL` is built from `POSTGRES_PASSWORD`; `FRONTEND_URL` and the Google callback come from `PUBLIC_URL`; `TRUST_PROXY` defaults to 2
  - a missing secret stops `docker compose` with a message (`${VAR:?…}`)
- `backup` service (profile `tools`, D9): `postgres:17-alpine` runs `backend/scripts/backup.sh` (mounted read-only) into `${BACKUP_HOST_DIR:-./backups}`; with `/scripts/restore.sh <dump>` it restores.
- `.env.prod.example` with notes on every variable and how to generate the secrets. `.gitignore` keeps it and ignores `.env.prod` and `/backups/`.
- `scripts/docker-smoke.mjs` (Node 22, no packages): talks to the stack only through nginx and checks:
  - health
  - the SPA, `/tasks`, `/login`, `sw.js`
  - the redirect of plain HTTP to `PUBLIC_URL`
  - the Superuser's sign-in with a `Secure` refresh cookie
  - a Socket.IO connection with the token over WebSocket
  - a task and an upload that downloads unchanged
  - `--again` checks after a restart that both are still there

**Verified** (throwaway secrets in the scratchpad):
- `up -d --build` on empty volumes: 39 migrations, the bootstrap creates the permissions, the four roles and the Superuser; the smoke test passes 9 of 9.
- A refused token: the gateway answers `41` (disconnect), so the socket check would fail.
- Rate limits per client behind the proxy: four sign-ins with `X-Forwarded-For: 203.0.113.5` give 401, 401, 401, 429; a fifth from `203.0.113.6` gives 401. `TRUST_PROXY=2` works.
- `down`, then `up`: the volumes stay, "No pending migrations", the bootstrap creates nothing, `--again` passes.
- An update with a new migration (a throwaway one, removed again): `up -d --build` applies it; the frontend container wasn't recreated and still reached the new backend (nginx's resolver).
- Backup and restore:
  - `run --rm backup` writes the dump (mode 600, owned by root)
  - after deleting the smoke task, with the backend stopped, `run --rm -e RESTORE_CONFIRM=effsync backup /scripts/restore.sh /backups/<dump>` brings it back

## 2026-12-11 – DK4: CI, docs and final verification

**Done:**
- CI job `docker` (D10):
  - writes throwaway secrets, `up -d --build --wait` under its own project name `effsync-ci`
  - checks that backend and frontend don't run as root
  - runs `scripts/docker-smoke.mjs` in a `node:22-alpine` container on the stack's network, so it reaches nginx the same way on GitHub and under `act`, whose jobs use the host's Docker
  - then `down`, `up` and the smoke test with `--again`
  - logs on failure, `down -v` always
- README (en and de):
  - section "Deployment with Docker": configuring, starting, a reverse-proxy example for nginx and Caddy, the first sign-in, and a table for status, logs, stop, update, backup, restore and deleting
  - a feature row
  - the note on `TRUST_PROXY` in the production section
- `backend/.env.example`: `TRUST_PROXY`.
- `FOLLOW_UP_PLAN.md` G18 with two findings for later:
  - Google sign-in can't be switched off
  - image digests, scans and the SPA's security headers go to #174
- `THESIS_ALIGNMENT.md` F1: the Compose part is done; the VPS and the retention cron jobs stay future work.

**Review** (`code-review`, medium, the whole diff against `development`): no finding in #173's code. Two older ones, outside this diff, for the security review #174:
- `authStore.js` never removes the tokens that versions before #149 left in `localStorage`
- the login's Origin check runs after the password check, so a cross-site form can use up a victim's login throttle

**Verified (`act`):** `docker` (both smoke runs 9 of 9 and 7 of 7, uid 1000 and 101), `backend-tests`, `backend-e2e` and `restore-drill` (with the seed's shared permission list) succeeded.

**Manual check (2026-12-11):** passed.
- The stack started from empty volumes with throwaway secrets, `PUBLIC_URL=https://localhost:8443`.
- In front of it ran a temporary Caddy (`caddy reverse-proxy --from https://localhost:8443 --to frontend:8080 --internal-certs`), as the outer proxy.
- In the browser you signed in as the initial Superuser and used the app; everything worked.
- Stack, Caddy, volumes, secrets and dumps were removed afterwards. Nothing open.
