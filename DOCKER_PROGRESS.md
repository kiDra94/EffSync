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
