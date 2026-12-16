---
description: Every variable of .env.prod, its value in the example and what it does.
---

# Configuration

<!-- generated from .env.prod.example by docs/scripts/gen-config.mjs: change the comments there, then npm run gen:config -->

The configuration is `.env.prod` in the repository folder, a copy of `.env.prod.example`. A change takes effect with `$COMPOSE up -d`. This page is generated from `.env.prod.example` by `npm run gen:config`, so the two always say the same.

A value marked "(default)" belongs to a variable that is commented out in the example: without it, that value applies.

## Required

| Variable | Value in the example | What it does |
|---|---|---|
| `PUBLIC_URL` | `https://effsync.example.at` | The public `https://` address of EffSync as the browser sees it, without a slash at the end. The backend redirects plain HTTP there, and the Google callback is built from it. |
| `POSTGRES_PASSWORD` | – | The database password: `openssl rand -hex 24` (hex, as it goes into a URL). Read only when the database volume is created: changing it later needs `ALTER USER` in the database too. |
| `JWT_SECRET` | – | Signs the sign-in tokens: `openssl rand -hex 32`. At least 32 characters; the backend refuses to start with less. |
| `TWO_FACTOR_ENCRYPTION_KEY` | – | Encrypts the 2FA secrets: `openssl rand -hex 32`, exactly 64 hex characters. Back it up apart from the database dumps: without it the 2FA of a restored database can't be read. |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | – | The OAuth client for "Mit Google anmelden"; the redirect URI to register at Google is `PUBLIC_URL/api/auth/google/callback`. The backend needs values even without Google sign-in: then any placeholder will do. |

## The first Superuser

| Variable | Value in the example | What it does |
|---|---|---|
| `INITIAL_SUPERUSER_USERNAME`, `INITIAL_SUPERUSER_EMAIL`, `INITIAL_SUPERUSER_PASSWORD` | `schuladmin`, `admin@effsync.example.at`, `change-me-on-first-start` | Created on the first start while there is no Superuser; later starts change nothing, even with other values. Username and password 7–32 characters. Sign in, change the password, then empty all three values here: all three or none, or the backend refuses to start. |
| `INITIAL_SUPERUSER_FIRSTNAME`, `INITIAL_SUPERUSER_LASTNAME` | `EffSync`, `Superuser` (default) | The Superuser's name, optional. |

## Mail

| Variable | Value in the example | What it does |
|---|---|---|
| `SMTP_HOST` | `smtp.example.at` | The SMTP server for the sign-up confirmation, password resets, reminders and digests. |
| `SMTP_PORT`, `SMTP_SECURE` | `587`, `false` | `587` with STARTTLS and `SMTP_SECURE=false`, or `465` with TLS from the start and `SMTP_SECURE=true`. |
| `SMTP_USER`, `SMTP_PASSWORD` | – | The account's login. |
| `EMAIL_FROM` | `EffSync <noreply@effsync.example.at>` | The sender. Many mail servers send only from their own domain. |

## Optional

| Variable | Value in the example | What it does |
|---|---|---|
| `EFFSYNC_BIND`, `EFFSYNC_PORT` | `127.0.0.1`, `8080` (default) | Where the stack listens for the reverse proxy. Keep it on `127.0.0.1`: the backend trusts the forwarding headers of the proxies in front of it. |
| `TZ` | `Europe/Vienna` (default) | The school's time zone for reminder times, deadline days and dates in mails. The e-mail digest always runs at 07:00 Vienna time. |
| `THROTTLE_LIMIT` | `10` (default) | Requests per client address and minute to one API route. Raise it when many users share one address, e.g. a school's NAT. |
| `AUTH_THROTTLE_LIMIT` | `20` (default) | The same for sign-in, registration, password and 2FA. Five failed sign-ins lock an account for 15 minutes anyway, whatever this says. |
| `JWT_EXPIRATION` | `15m` (default) | How long a sign-in token lasts before the app renews it in the background. |
| `TRUST_PROXY` | `2` (default) | How many proxies are in front of the backend: yours and the frontend's nginx. Add one for each further proxy, e.g. a load balancer. |
| `BACKUP_HOST_DIR`, `BACKUP_KEEP_DAYS` | `./backups`, `14` (default) | Where `run --rm backup` writes the dumps, and how many days they stay. |
| `DOCS_OPERATIONS` | `false` (default) | `true` builds the operations manual into the docs image (`/help/en/operations/`). Leave it off when the app is reachable from the internet. |
| `ENABLE_SWAGGER` | `false` (default) | `true` serves the API documentation (Swagger UI) at `/api` (#174 SR12). Leave it off in production. |
| `EFFSYNC_TAG` | `local` (default) | The tag of the three images Compose builds (`effsync-backend:<tag>`, …), e.g. a version, to keep the previous images apart for a rollback. |
