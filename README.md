# EffSync: web-based task management system for efficient organization and collaboration in teams
![CI Status](https://github.com/kiDra94/EffSync/actions/workflows/ci.yml/badge.svg?branch=development)

🇬🇧 **English** · 🇩🇪 [Deutsch](README.de.md)

Software that helps individuals and teams plan, organize, delegate, track and complete tasks, making projects and workflows more efficient.

EffSync was built as a diploma thesis project at HTL BULME Graz (Austria). The written thesis (in German) is located in [`thesis/`](thesis/).

> [!NOTE]
> EffSync is still under active development. The core features are working, others are still planned – see the status column in the [feature list](#features).

![Dashboard](documents/redesign/after/dashboard-light-1440.png)

## Screenshots

The redesign of issue #147 (German UI, light and dark; more in [`documents/redesign/after/`](documents/redesign/after/), the state before in [`documents/redesign/before/`](documents/redesign/before/)).

| Task board | Task detail |
|---|---|
| ![Task board](documents/redesign/after/tasks-light-1440.png) | ![Task detail](documents/redesign/after/taskdetail-light-1440.png) |
| **Calendar** | **Chat (dark)** |
| ![Calendar](documents/redesign/after/calendar-light-1440.png) | ![Chat](documents/redesign/after/chat-dark-1440.png) |
| **Documents** | **Login** |
| ![Documents](documents/redesign/after/documents-light-1440.png) | ![Login](documents/redesign/after/login-light-1440.png) |
| **Phone: dashboard** | **Phone: board (dark)** |
| ![Dashboard on a phone](documents/redesign/after/dashboard-light-375.png) | ![Board on a phone](documents/redesign/after/tasks-dark-375.png) |

## Target audience

- **Schools:** students and teachers. Teachers create tasks for classes, students hand in submissions and get graded.
- **Outlook:** a company-oriented version in which managers create tasks or tickets for employees. The main difference is that the database has to represent the company structure.

## Features

Legend: ✅ implemented · 🟡 partially implemented · ❌ not implemented

### Tasks

| Feature | Responsible | Status |
|---|---|---|
| Create, edit and delete tasks | Drazen | ✅ |
| Subtasks of arbitrary depth (with protection against circular references) | Drazen | ✅ |
| Sort by due date and priority, filter by status | Drazen | ✅ |
| Deleting requires typing the task title (like on GitHub) | Drazen | ✅ |
| Task templates | Drazen | ✅ |
| Add members to tasks with rights `READ`/`WRITE`/`EXECUTE` per task, which also apply to its subtasks | Ereny / Drazen | ✅ |
| Private tasks: teachers and students see only the tasks they are part of, admins see all | Drazen | ✅ |
| Logical combination of subtasks (AND, OR, XOR, NOT) to automatically complete the parent task | Drazen | ✅ |
| Lock submissions after the deadline or extend the deadline (creator only) | Ereny | ✅ |
| Grading of submissions by teachers | Ereny | ✅ |
| Grades view for students, grading remarks in the task detail view | Ereny / Drazen | ✅ |
| Comments on tasks with @mentions | Drazen | ✅ |
| Activity log for every task change, with an audit-log view for admins | Drazen | ✅ |
| Split tasks into required and optional parts | – | ❌ |
| Task closes automatically after _n_ successful submissions (e.g. coding challenge) | Ereny | ❌ |
| Automatically use unit test results as progress | Drazen | ❌ |

### Dashboard & calendar

| Feature | Responsible | Status |
|---|---|---|
| Dashboard with project metrics (status distribution, progress, overdue tasks) | Ereny | ✅ |
| Calendar with year, month, week and day view incl. timetable | Ereny / Drazen | ✅ |
| UI personalization (currently: dark mode, saved per user, and calendar settings; no freely selectable elements) | Drazen | 🟡 |
| Global search over projects, tasks, notes, templates and users, grouped by category | Drazen | ✅ |

### Communication & notifications

| Feature | Responsible | Status |
|---|---|---|
| Live chat (direct and group) via WebSockets | Drazen | ✅ |
| Chats linked to a task or a class; two users always share one direct chat | Drazen | ✅ |
| Unread counts per chat on every device; "Gelesen" in direct chats | Drazen | ✅ |
| In-app notifications for deadlines, overdue tasks, comments and mentions | Ereny | ✅ |
| Email notifications (daily deadline reminder, mentions, comments) and a daily or weekly digest of the unread notifications, with per-user settings | Ereny | ✅ |
| Send custom emails or questions to all members or to self-defined groups | Ereny | ❌ |

### Documents

| Feature | Responsible | Status |
|---|---|---|
| Upload files, attach them to tasks, open PDFs, images and text in the browser, download | Ereny | ✅ |
| File size limited to 25 MB (frontend and backend) | Ereny | ✅ |
| Share documents with other users | Ereny | ❌ |

### Users & security

| Feature | Responsible | Status |
|---|---|---|
| Registration with e-mail confirmation and login (JWT with refresh tokens and logout) | Ereny / Drazen | ✅ |
| Sign in with Google (OAuth 2.0) and password reset by e-mail | Ereny / Drazen | ✅ |
| Profile management (name, username, email), password change and profile picture | Ereny / Drazen | ✅ |
| Roles and permissions (RBAC) incl. admin interface | Ereny | ✅ |
| User management for admins (create, edit, delete; deleted accounts are anonymized per GDPR) | Drazen | ✅ |
| System configuration for the Superuser: which permissions each role has | Drazen | ✅ |
| Rate limiting and security headers (`@nestjs/throttler`, `helmet`) | Drazen / Ereny | ✅ |
| Two-factor authentication (TOTP with an authenticator app, admin reset) | Ereny | ✅ |
| Installable as an app (PWA: manifest, icons, an offline page; no offline data) | Drazen | ✅ |
| Production deployment with Docker Compose (database, backend, nginx; backups, a smoke test in CI) | Drazen | ✅ |

### School administration

| Feature | Responsible | Status |
|---|---|---|
| Manage classes, departments and timetables | Drazen / Ereny | ✅ |
| Notes | Drazen / Ereny | ✅ |

## Tech stack

| Area | Technologies |
|---|---|
| Frontend | Vue 3, Vite, Pinia, Vue Router, Bootstrap 5, Chart.js, Socket.io client, vue-i18n (German and English), Lucide icons, Inter; a design system of tokens (`frontend/src/styles/tokens.css`, light and dark) and base components, see [frontend/README.md](frontend/README.md#design-system-and-languages-147) |
| Backend | NestJS 12 (TypeScript), Passport (JWT, Google OAuth 2.0), Socket.io, Nodemailer, Swagger |
| Database | PostgreSQL with Prisma 7 (migrations and seed in `backend/prisma/`) |
| Testing | Vitest and Cypress (frontend), Jest incl. E2E tests (backend) |
| CI | GitHub Actions on every push and PR: lint, unused code (`knip`), dependency rules (`dependency-cruiser`), unit tests with coverage thresholds, build, backend E2E tests and the restore drill |
| Manuals | VitePress 2 (static site in its own nginx container under `/help/`, with a JSON help API) |
| Thesis | LaTeX (`thesis/main.tex`) |

## Architecture

The backend is organized by business domain, not by database table: each **bounded context** lives in `backend/src/contexts/<context>/`, and `backend/src/shared/` holds what all of them use (Prisma client, unit of work, config validation, Socket.io transport).

| Context | Responsible for |
|---|---|
| `identity-access` | login, tokens, 2FA, users, roles and permissions, guards |
| `task-management` | tasks, members and their rights, templates, comments, grade remarks, activity log |
| `communication` | chat rooms and messages |
| `documents-notes` | documents (incl. grading) and notes |
| `school-organization` | classes, departments, subjects, rooms, schedules, lesson slots |
| `notifications` | in-app notifications, e-mail and its preferences, cron jobs |
| `reporting` | dashboard metrics |

Each context has the layers `domain/`, `application/`, `infrastructure/` and `presentation/`. Another context is reached only through its `application/index.ts`, and a task change and its activity-log entry are saved in one transaction. `dependency-cruiser` enforces these rules in CI. Details: [`backend/src/contexts/README.md`](backend/src/contexts/README.md).

The frontend keeps data in Pinia stores (`frontend/src/stores/`), which use the single HTTP client in `frontend/src/api/`; views and components never call the API directly, which an ESLint rule enforces.

## Running the project locally

Requirements: Node.js 24 (see `.nvmrc`) and a running PostgreSQL database.

### Backend

```bash
cd backend
npm install
cp .env.example .env
```

Set at least these values in `.env`:

- `DATABASE_URL`: e.g. `postgresql://postgres:postgres@localhost:5432/effsync?schema=public`
- `JWT_SECRET` (required: the backend refuses to start without it and without `DATABASE_URL`)
- `TWO_FACTOR_ENCRYPTION_KEY` (required): 64 hex characters, e.g. from `openssl rand -hex 32`; it encrypts the 2FA secrets
- `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET`: only needed for Google sign-in, see [`documents/GOOGLE_OAUTH_SETUP.md`](documents/GOOGLE_OAUTH_SETUP.md)

Then create the database, fill it with test data and start the server:

```bash
npx prisma migrate dev
npm run seed
npm run start:dev
```

The API runs at `http://localhost:3000/api`, and the Swagger documentation is served at the same URL. In production Swagger is off unless `ENABLE_SWAGGER=true`.

In development the backend sends no real mail. To see the mails (comments, mentions, deadlines, the digest, password resets), start the mail catcher Mailpit and set `DEV_SMTP_HOST=localhost` in `.env`; its web UI is at `http://localhost:8025`. `npm run digest:now` sends the due digests at once instead of at 07:00 (`-- --monday` includes the weekly ones):

```bash
docker compose -f docker-compose.mailpit.yml up -d
```

### Frontend

```bash
cd frontend
npm install
cp .env.example .env
npm run frontend
```

The frontend runs at `http://localhost:5173`. After seeding you can log in, for example as Superuser with the username `adminadmin` and the password `password123`.

> The seed data (`backend/prisma/seed.ts` and `backend/prisma/test-seed.ts`), including the demo login above, is for development, demos and tests only. Never seed a production database with it.

### Authentication and CSRF

The API authenticates every request with a short-lived access token (a JWT, 15 minutes) that the frontend sends in the `Authorization: Bearer …` header. The 7-day refresh token lives only in the httpOnly cookie `effsync_rt` (`SameSite=Strict`, `Path=/api/auth`, `Secure` in production), so no script in the page can read it, and no answer or URL contains it.
- **Setting the cookie:** login, the two-factor step, the password change and the Google sign-in set it.
- **Refresh:** `POST /api/auth/refresh` rotates the cookie and returns a new access token.
- **Logout:** `POST /api/auth/logout` revokes the session and clears the cookie.
- **Sessions:** `GET /api/auth/sessions` lists the own active sessions with their device (browser and system only, no IP address) and marks the one of this browser's cookie; `DELETE /api/auth/sessions/:id` signs one out. Both need the access token. The profile shows them in the "Sitzungen" tab.
- **Frontend:** the access token lives in memory only. After a reload the frontend gets a new one through the cookie; the browser's storage (`localStorage`, `sessionStorage`) holds no token and no user data. The one entry is Vue Router's scroll positions (`vue-router:scroll` in `sessionStorage`, paths and coordinates only).

**CSRF:**
- Every route except refresh and logout accepts only the header, which another site can't make the browser send. The session list reads the cookie too, but only to mark the current session, and needs the header as well.
- The two cookie routes are protected by `SameSite=Strict`. They also accept the cookie only from the origin in `FRONTEND_URL` (the `Origin` header; 403 otherwise).
- The routes that set the cookie (login, the two-factor step, the password change) refuse a request from another origin, so another site can't sign a browser in to an account of its choosing (login CSRF). For the login this happens before the password check and the rate limit, so another site can't use them up either.
- The Google callback is reached by Google's redirect, so it can't check the `Origin`. Instead, each start of the Google sign-in keeps a random OAuth `state` in the short-lived httpOnly cookie `effsync_oauth` (`SameSite=Lax`, so it survives the redirect back from Google; `Path=/api/auth/google`, 10 minutes) and sends it to Google. The callback goes on only when Google brings back the same value, checked before the code is exchanged; so another person's callback URL can't sign a browser in. Whether the start was a sign-in or a password reset also comes from that cookie, never from the URL.
- CORS only allows `FRONTEND_URL` as well.
- So **frontend and API must run on one domain** in production: the reverse proxy below serves both, and the frontend calls `/api` on its own origin. On another site the browser would never send the cookie.

Login accepts the username or the e-mail address, once the address is confirmed (see below). After the Google sign-in, the callback sets the cookie and redirects to `/auth-callback` without any token in the URL; for a user with two-factor authentication, the URL fragment carries only the challenge for the code step. A failed Google sign-in (a wrong `state`, a cancel at Google, a failed code exchange) goes back to the login page with a message; an account that is linked to another Google account or whose e-mail address belongs to another account gets its own message.

The only other cookie is `effsync_lang`, the language picked before login (readable by the page, no token, `SameSite=Lax`, one year). Neither cookie needs consent: the sign-in cookie is strictly necessary, and the language cookie is functional; a privacy policy should mention it.

Deploying the cookie (issue #149) revokes all existing sessions (migration `20261209100000_revoke_sessions_for_cookie`), so everyone signs in once more.

### Access rules from the security review (#174)

The review in [SECURITY_REVIEW.md](SECURITY_REVIEW.md) led to these rules; [SECURITY_PROGRESS.md](SECURITY_PROGRESS.md) names the test for each.

- **Registration:**
  - `POST /api/auth/register` always answers `202` with the same body, whether the e-mail address has an account or not. A taken username is still a `409`.
  - A new account gets a link to `/verify-email`, valid for 24 hours. Until it is confirmed, the login answers `403` with `error: "EMAIL_NOT_VERIFIED"` and sends the link again (at most every 5 minutes).
  - If the address already has an account, its owner gets a mail saying so, and nothing is created.
  - Accounts from before, and accounts that admins create, count as confirmed. A password reset by e-mail or a Google sign-in confirms an address too.
- **Google sign-in with an address that has an account:** it links the account, clears its password and ends its sessions and its 2FA. Whoever registered the address first can't keep a way in. The profile then points to "Passwort vergessen" to set a password.
- **Changing a task** (`PATCH /api/tasks/:id`):
  - the creator (also of a task above), Admins and Superusers change everything;
  - members with W change everything except the deadline, the assignee and the parent;
  - the assignee and members without W only set status and progress.
- **Documents:**
  - Teachers see a task's documents only if they see the task. Their own, shared ones and documents without a task stay as before. Admins and Superusers see everything.
  - Files are read only through `GET /api/documents/:id/download`; `UPLOAD_DIR` is not served as a folder.
  - An upload's type comes from its extension, and PDFs and images must really be what their name says. The browser opens PDFs, images and text files; everything else is downloaded. Downloads carry `Content-Security-Policy: sandbox`.
- **Mentions:** an `@mention` sends a mail only to someone who sees the task.
- **Superuser accounts:** only a Superuser changes a Superuser's 2FA, roles or direct permissions.
- **Roles:** the backend reads a user's role from the database on every request, so taking a role away counts at once.
- **Live connections:** a WebSocket belongs to one session. It ends when that session is signed out, when the password changes or 2FA is turned on, and when its access token expires.
- **Headers:** nginx sends a CSP (`script-src 'self'`, `frame-ancestors 'none'`), `X-Frame-Options: DENY` and `nosniff` with the app (`frontend/security-headers.conf`).

### Production: HTTPS behind a reverse proxy

In production (`NODE_ENV=production`) the backend expects a reverse proxy (for example nginx or Traefik) in front of it that terminates TLS and sets `X-Forwarded-Proto`. The app trusts the first proxy (`TRUST_PROXY` sets how many; the Docker setup below has two), redirects every request that came in over plain HTTP with `308` (method and body are kept) to the same path under `PUBLIC_URL`, the backend's public `https://` address, which is required in production, and sends HSTS headers. Without such a proxy every request counts as HTTP and is redirected. Because the app trusts the proxy's `X-Forwarded-For` and `X-Forwarded-Proto`, the backend port (3000) must be reachable only through the proxy, not published or open in the network: otherwise a client can fake its IP address around the rate limit and skip the redirect. `THROTTLE_LIMIT` sets how many requests one IP address may make per minute (default 10), `AUTH_THROTTLE_LIMIT` the same for sign-in, registration, password and 2FA (default 20); when the users share one public address, as behind a school's NAT, set them accordingly higher. Five failed sign-ins lock an account for 15 minutes, whatever the address.

**Installing as an app (PWA, issue #170):** browsers offer installing EffSync (Chrome and Edge in the address bar or menu, Samsung Internet in its menu, Safari on iOS with "Zum Home-Bildschirm") only from a secure origin: HTTPS, or `localhost` in development. The proxy must serve `/sw.js`, `/manifest.webmanifest` and `/offline.html` from the root of the frontend's domain, as the build places them. The service worker caches only the offline page; every API request goes to the server.

### Deployment with Docker

`docker-compose.prod.yml` (issue #173, plan in [DOCKER_GOALS.md](DOCKER_GOALS.md)) runs EffSync with four containers:
- **`db`**: PostgreSQL 17, with its data on the volume `db-data`
- **`backend`**: on every start it applies the migrations, writes the base data and starts the API. The base data is the roles, the permissions and, once, the first Superuser. Uploaded files and profile pictures are stored in the database, so the database backup holds them too; the volume `uploads` only keeps files of older versions. The container runs in the school's time zone (`TZ`, default `Europe/Vienna`), so reminders come at 08:00 local time.
- **`frontend`**: nginx serves the app and forwards `/api` and `/socket.io` to the backend, and `/help/` to `docs`. It is the only container with a port.
- **`docs`**: the manuals and their help API under `/help/` (see [Manuals](#manuals)).

HTTPS stays with your reverse proxy, which forwards to that port.

You need Docker Engine with the Compose plugin (v2) and a reverse proxy with a certificate for your domain.

1. **Configure:**
   ```bash
   cp .env.prod.example .env.prod && chmod 600 .env.prod
   ```
   Fill in:
   - `PUBLIC_URL`, the public `https://` address
   - the secrets (`openssl rand -hex 24` for `POSTGRES_PASSWORD`, `openssl rand -hex 32` for `JWT_SECRET` and `TWO_FACTOR_ENCRYPTION_KEY`)
   - the first Superuser (`INITIAL_SUPERUSER_*`)
   - SMTP
   - Google (the backend needs values even without Google sign-in; placeholders will do)
   - `TZ`, only if the school isn't on Vienna time

   `.env.prod` stays off git.
2. **Start:**
   ```bash
   docker compose -f docker-compose.prod.yml --env-file .env.prod up -d --build
   ```
   The stack listens on `127.0.0.1:8080` (`EFFSYNC_BIND`, `EFFSYNC_PORT`).
3. **Reverse proxy:** forward the domain to that port and pass the forwarding headers. With nginx:
   ```nginx
   location / {
     proxy_pass http://127.0.0.1:8080;
     proxy_http_version 1.1;
     proxy_set_header Host $host;
     proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
     proxy_set_header X-Forwarded-Proto $scheme;
     proxy_set_header Upgrade $http_upgrade;
     proxy_set_header Connection "upgrade";
     proxy_read_timeout 1h;
     client_max_body_size 26m;
   }
   ```
   With Caddy, `reverse_proxy 127.0.0.1:8080` is enough.
   - The backend trusts two proxies, yours and the frontend's nginx (`TRUST_PROXY=2`), so its rate limits see each client's address.
   - Don't publish the port on a public interface: anyone who reaches it directly could forge those headers.
4. **First sign-in:** sign in as `INITIAL_SUPERUSER_USERNAME`, change the password in the profile, then delete `INITIAL_SUPERUSER_PASSWORD` from `.env.prod`. A Superuser is created only while there is none, so later starts change nothing.

**Operating** (each command with `docker compose -f docker-compose.prod.yml --env-file .env.prod`):

| Task | Command |
|---|---|
| Status and health | `… ps` |
| Logs | `… logs -f backend` (or `frontend`, `docs`, `db`) |
| Stop (data stays) | `… down` |
| Update | `git pull`, then `… up -d --build`; the backend applies new migrations on start |
| Back up | `… run --rm backup` writes `effsync-<time>.dump` to `./backups` (`BACKUP_HOST_DIR`, kept `BACKUP_KEEP_DAYS` days) |
| Restore | `… stop backend`, then `… run --rm backup /scripts/restore.sh /backups/<file>.dump` (asks for the database name `effsync`), then `… start backend` |
| Delete everything, data included | `… down -v` |

- The dumps belong to root and only root can read them, as they hold password hashes.
- Back up `.env.prod` too, above all `TWO_FACTOR_ENCRYPTION_KEY`.
- CI builds the images on every pull request, starts the stack and runs `scripts/docker-smoke.mjs` through nginx. It checks sign-in, the live connection, a task, an upload, and that the data survives `down` and `up`.

### Manuals

The user manual (German and English) and the operations manual (English) are a [VitePress](https://vitepress.dev) site in `docs/` (issues #49 and #50, plan in [DOCS_GOALS.md](DOCS_GOALS.md), details in [docs/README.md](docs/README.md)):

- **Where:** under `/help/` of the app, served by the container `docs` (nginx, static files, no database). In development `cd docs && npm run dev` serves it on port 5174, and the app's Vite forwards `/help` there.
- **In the app:** the question mark next to the notifications ("Hilfe") and "Hilfe" on the sign-in pages open the page for the screen you are on, in your language.
- **Help API:** `GET /help/api/v1/pages.json` lists every page with its language, title, description, URL, sections and the app screens (`appRoutes`) it explains. It is static JSON, versioned, readable from other origins (CORS `*`), so another tool or a chatbot can link into the manuals.
- **Labels:** the manuals take the app's button and field names from `frontend/src/locales/`, so they always match the app; an unknown key fails the build. CI builds the site and checks that every screen of the app has a page in both languages.
- **Operations manual** (#180): a tutorial for the first installation, runbooks (update, rollback, backup and restore, move, reverse proxy, mail, secrets, 2FA, rate limits, monitoring, troubleshooting), each walked through on the production stack and dated, and a reference with the configuration, the REST API from the OpenAPI document and the code from its doc comments (TypeDoc); the references are generated, and CI fails when they are out of date. It is left out of the image unless built with `DOCS_OPERATIONS=true` in `.env.prod`, so it isn't public by default; it is readable in `docs/src/en/operations/` either way.

### Backup and restore (runbook)

Backup and restore (UC-41) is the Superuser's job: they run these scripts as the operator of the server; there is no in-app backup function (decision Q7). The scripts make a full logical dump in PostgreSQL's custom format (`documents/AP7-6.md`). They need the PostgreSQL client tools at least in the server's major version (17); `PG_BINDIR` points to them if another version comes first in the `PATH`. `DATABASE_URL` is the backend's.

**Back up** (daily, e.g. with a systemd timer or cron):

```bash
cd backend
DATABASE_URL=postgresql://… BACKUP_DIR=/var/backups/effsync BACKUP_KEEP_DAYS=14 scripts/backup.sh
```

It writes `effsync-<UTC time>.dump` (by default to `backend/backups`, which git ignores), readable only by its owner, reads all of the archive back, deletes the dumps older than `BACKUP_KEEP_DAYS` days in that folder and prints the file name. The password from `DATABASE_URL` goes to the PostgreSQL tools as `PGPASSWORD`, not on the command line. Copy the dumps off the server as well (e.g. with `rclone`); a dump on the same disk doesn't survive the disk. With one dump a day, at most a day of data is lost (RPO 24 h).

**Restore:**

1. Stop the backend, so nobody writes during the restore.
2. Run `DATABASE_URL=postgresql://… scripts/restore.sh /var/backups/effsync/effsync-<time>.dump`; it shows the database and server and asks for the database name to confirm. The schema `public` is dropped with everything in it, tables of later migrations too, and recreated from the dump, in one transaction: either the database is the dump afterwards, or nothing changes.
3. Start the backend of the same version as the backup (its migrations must match the dump), then sign in and check a few tasks.

**Drill:** CI runs `scripts/restore-drill.sh` on every pull request and push to `main` and `development`: it backs up the seeded test database, restores it into a fresh one and compares the schema, the data (sequences included) and the row count of every table, checks that a restore without confirmation writes nothing, and restores again over changed data and a newer table. It runs only on a database whose name ends in `_test`. Locally: `DATABASE_URL=postgresql://postgres:postgres@localhost:5433/effsync_test scripts/restore-drill.sh` with the test database running.

### Two-factor authentication

Users turn 2FA on in their profile (Security tab): the backend makes a TOTP secret and shows it as a QR code for an authenticator app (e.g. Google Authenticator); the first 6-digit code turns it on. From then on, `POST /api/auth/login` answers a correct password with `{ two_factor_required: true, challenge_token }` instead of tokens, and `POST /api/auth/2fa/verify` with the challenge and the current code returns the access token and sets the refresh cookie; a wrong code is a `401`, and after 5 minutes the challenge expires (sign in again). Each code works once, and after five wrong codes in a row the check locks for 15 minutes. Sign-in with Google asks for the code the same way. Turning 2FA on ends the user's other sessions.

The secrets are stored encrypted (AES-256-GCM) with `TWO_FACTOR_ENCRYPTION_KEY`. Back the key up apart from the database dumps: without it, the 2FA of a restored database can't be read, and every user has to have it reset.

**Admin reset** (lost phone, there are no recovery codes): an admin with `manage_users` calls `DELETE /api/users/<id>/two-factor`; the user then signs in with the password alone and can set 2FA up again. Without the API, the operator can do the same in the database: `DELETE FROM user_two_factor WHERE user_id = <id>;`.

### Tests

```bash
(cd backend  && npm test)
(cd frontend && npm test && npm run test:e2e:dev)   # Cypress against the running dev server
```

The backend E2E tests run against their own disposable PostgreSQL database, never against the one in `backend/.env`. Before the suite starts, they reset that database with `prisma migrate reset --force` and fill it from `prisma/test-seed.ts`:

```bash
cd backend
docker compose -f docker-compose.test.yml up -d   # test database on port 5433
npm run test:e2e
docker compose -f docker-compose.test.yml down
```

The connection is configured in `backend/.env.test`. The setup refuses to run against a database whose name doesn't end in `_test`.

More details on the backend can be found in [`backend/README.md`](backend/README.md).

## Documentation

The project documentation in `documents/` is written in German.

- [Project overview](documents/Projekt-Uebersicht.md)
- [Git workflow](documents/git-flow.md)
- [Roles and permissions](documents/RBAC_ABAC.md)
- [ERD (dbdiagram.io)](https://dbdiagram.io/d/685e55b0f413ba3508290b48)

The manuals are in `docs/src/`: the [user manual](docs/src/manual/quick-start.md) in German ([English](docs/src/en/manual/quick-start.md)) and the [operations manual](docs/src/en/operations/index.md); in a running app under `/help/` (see [Manuals](#manuals)).

The backend refactor that aligned the code with the thesis is documented in English:

- [GOALS.md](GOALS.md): target architecture, milestones and decisions
- [PROGRESS.md](PROGRESS.md): what each milestone changed and how it was verified
- [THESIS_ALIGNMENT.md](THESIS_ALIGNMENT.md): every claim of the thesis, with its status in the code
- [UNUSED_CODE.md](UNUSED_CODE.md): unused code that was removed or implemented

## Similar systems

- [Smartsheet](https://www.smartsheet.com/)
- [Quickbase](https://www.quickbase.com/)
- [Jira](https://www.atlassian.com/de/software/jira)

## License

Copyright © 2025–2026 Dražen Plavšić, Ereny Micail

- **Source code** (`backend/`, `frontend/` and everything else not listed below): [MIT](LICENSE)
- **Thesis, documentation and logos** (`thesis/`, `documents/`, `logos/`): [CC BY-NC-ND 4.0](LICENSE-CC-BY-NC-ND-4.0.txt). You may share them with attribution, but not commercially and not in modified form.
