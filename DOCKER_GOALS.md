# Docker Goals – EffSync

Issue #173, branch `173-production-deployment-with-docker` (from `development` at `0eca0c2`). Analysis date: 2026-12-11.

EffSync runs on a server with one command: a container each for the frontend, the backend and the database, started together by Docker Compose. It is the base for the operations manual (#49).

Progress is logged in [DOCKER_PROGRESS.md](DOCKER_PROGRESS.md), created in milestone DK1.

Status: **you said to start 2026-12-11. D1–D10 are mine, for your check. DK1–DK4 done; your manual check passed 2026-12-11.**

## Summary

- `backend/Dockerfile`, `frontend/Dockerfile` (nginx) and `docker-compose.prod.yml` start the app with `docker compose -f docker-compose.prod.yml --env-file .env.prod up -d --build`.
- nginx serves the app and forwards `/api` and `/socket.io` to the backend: one origin, as in development.
- HTTPS stays with a reverse proxy in front (as the README describes); the stack listens on `127.0.0.1:8080` by default.
- Three small backend additions that production needs: a health route, a production bootstrap (roles, permissions, the first Superuser) and a configurable `trust proxy`.
- A CI job builds the images and checks the running stack.

## 1. Analysis

### 1.1 What exists

- Compose files only for the test database (`backend/docker-compose.test.yml`, `postgres:17-alpine`) and Mailpit. No Dockerfile.
- `NODE_ENV=production` already:
  - requires `JWT_SECRET` (≥ 32 characters), `FRONTEND_URL` and an `https://` `PUBLIC_URL` (`env.validation.ts`)
  - sets `trust proxy` to 1 and redirects plain HTTP to `PUBLIC_URL` (`app.setup.ts`, `https-only.ts`)
  - marks the cookies `Secure`
  - sends mail over `SMTP_*`
- Prisma 7 with `prisma.config.ts` (imports `dotenv/config`); the `prisma` CLI and `dotenv` are dev dependencies, although `main.ts` imports `dotenv` at runtime.
- **No production way to create base data.** `prisma/seed.ts` first deletes every table, then writes demo data. The roles, the permissions and their defaults (`role-permissions.ts`) come only from the seed. The migrations create the ghost user and the four priorities.
- Uploads: `UPLOAD_DIR` (default `./uploads`, relative to the working directory), served under `/api/uploads/`.
- WebSockets: Socket.IO at `/socket.io`, CORS only for `FRONTEND_URL`. The frontend uses `/api` and the same origin when `VITE_API_URL` is `/api` and `VITE_WS_URL` is empty (`src/config/urls.js`).
- No health route; `GET /api` is Swagger UI.
- Backup scripts (`backend/scripts/backup.sh`, `restore.sh`) need bash and the PostgreSQL client tools and take `DATABASE_URL`.
- `GoogleStrategy` throws at startup when `GOOGLE_CLIENT_ID` is empty, so production needs values even without Google sign-in (noted in the docs; making Google optional is out of scope).

### 1.2 Thesis claims touched

- **F1** (`10_Ausblicke.tex:11-13`): self-hosted deployment with Docker Compose on a VPS. This issue delivers the Compose part; the VPS and the maintenance cron jobs stay future work. **T17** (CD part) stays with F1.

## 2. Decisions (mine, for your check)

- **D1 Layout:**
  - `backend/Dockerfile`
  - `frontend/Dockerfile` with `frontend/nginx.conf`
  - `docker-compose.prod.yml` and `.env.prod.example` in the repo root
  - the real `.env.prod` is ignored by git
- **D2 Base images:** these are pinned by tag; digests are for #174.
  - `node:22-bookworm-slim` for the backend: glibc, as in CI and development, so Prisma's engine and `bcrypt` need no extra build
  - `nginxinc/nginx-unprivileged` (alpine) for the frontend: non-root, port 8080
  - `postgres:17-alpine`, as in the tests
- **D3 Migrations at start:**
  - the backend container runs `prisma migrate deploy`, then the bootstrap (D4), then the app
  - `prisma` and `dotenv` move to `dependencies`
  - one backend instance, so there is no race
- **D4 Production bootstrap** `node dist/src/cli/bootstrap` (idempotent, never deletes):
  - creates missing permissions and roles
  - gives a role its default permissions only when it has none, so a Superuser's later changes stay
  - creates the first Superuser from `INITIAL_SUPERUSER_*` when no Superuser exists
  - the permission list moves from `seed.ts` to the identity-access domain, so seed and bootstrap share it
- **D5 One origin:** nginx serves the SPA (fallback to `index.html`) and forwards `/api/` and `/socket.io/` (WebSocket upgrade) to `backend:3000`. `FRONTEND_URL` and `PUBLIC_URL` are the same public `https://` address. The image builds with `VITE_API_URL=/api`.
- **D6 TLS and client IPs:**
  - TLS stays outside; the frontend port binds to `127.0.0.1:8080` by default (`EFFSYNC_BIND`, `EFFSYNC_PORT`)
  - new `TRUST_PROXY` (hops, default 1); Compose sets 2 (outer proxy + nginx), so rate limiting sees the client's address, not the proxy's
  - nginx passes on `X-Forwarded-Proto` from the outer proxy
- **D7 Health:** new `GET /api/health`, public and not throttled: 200 with `{ status: "ok" }` when the database answers, else 503. Used by the container health check and the smoke test.
- **D8 Data:** named volumes for the database and for `/app/uploads`; only the frontend publishes a port.
- **D9 Backup:** a `backup` service (profile `tools`) runs the existing `backup.sh` and `restore.sh` in the `postgres:17-alpine` image, with the scripts mounted read-only and the dumps in `./backups`.
- **D10 CI:** a `docker` job builds both images, starts the stack with generated secrets and runs `scripts/docker-smoke.sh`.

## 3. Milestones

- [x] **DK1: Backend for production**
  - `GET /api/health` (D7); `TRUST_PROXY` (D6)
  - the bootstrap command (D4) with the shared permission list
  - `prisma` and `dotenv` in `dependencies`
  - Tests:
    - unit tests for health, trust proxy and the bootstrap rules
    - e2e: the bootstrap on a freshly migrated database twice gives the same result, and a changed role permission survives it
- [x] **DK2: Images**
  - the two Dockerfiles (multi-stage, non-root), `.dockerignore` files, `nginx.conf`:
    - SPA fallback
    - `no-cache` for `index.html` and `sw.js`, long caching for `/assets/`
    - the proxy for API and WebSockets, upload size 25 MB
  - Checks:
    - both build
    - `id -u` is not 0
    - no `.env`, tests or `node_modules` dev packages in the images (`docker history`, a file list)
- [x] **DK3: Compose**
  - `docker-compose.prod.yml` (health checks, restart policy, volumes, D8, D9), `.env.prod.example` with notes, `.gitignore`
  - `scripts/docker-smoke.sh`, which checks through nginx:
    - health
    - the SPA and its fallback
    - login as the initial Superuser
    - a Socket.IO handshake
    - an upload and its download
  - Checks:
    - `down` and `up` keep the data
    - an update runs new migrations
    - backup and restore through the `backup` service work
- [x] **DK4: CI, docs and final verification**
  - the `docker` CI job (D10)
  - README (en and de) section "Deployment with Docker"
  - `FOLLOW_UP_PLAN.md`; `THESIS_ALIGNMENT.md` F1
  - the code review; `act` for the backend jobs and the new job

## 4. Definition of done

- [x] `docker compose -f docker-compose.prod.yml --env-file .env.prod up -d --build` on a clean machine starts all three, and the app answers on the published port: sign in, a task, an upload and the live chat work. (smoke script, manual check)
- [x] `down` and `up` keep the database and the uploads; an update (`git pull`, `up -d --build`) runs new migrations.
- [x] The first Superuser comes from `.env.prod`; a second start changes nothing.
- [x] Containers run as non-root; no secret or `.env` in an image.
- [x] The CI job builds the images and passes the smoke check.
- [x] README (en and de) explains setup, start, stop, update, logs and backup; it feeds #49.
- [x] CI green, run locally with `act`.
- [x] Your manual check: start the stack and use the app through it. (Passed 2026-12-11, through a temporary Caddy with HTTPS.)

## 5. Out of scope

- TLS certificates and an outer proxy (a Caddy example can come later), hosting, a domain, deploying to a real server automatically.
- Google sign-in made optional; the security review of the setup (#174).
