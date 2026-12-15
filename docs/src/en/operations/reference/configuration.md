---
description: Every variable of .env.prod, its default and what it does.
---

# Configuration

The configuration is `.env.prod` in the repository folder, a copy of `.env.prod.example`. A change takes effect with `$COMPOSE up -d`.

## Required

| Variable | What to put in |
|---|---|
| `PUBLIC_URL` | the public address as the browser sees it, `https://…`, without a slash at the end. The backend redirects plain HTTP there, and the Google callback is built from it |
| `POSTGRES_PASSWORD` | `openssl rand -hex 24`. Read only when the database volume is created: changing it later needs `ALTER USER` in the database too |
| `JWT_SECRET` | `openssl rand -hex 32` (at least 32 characters; the backend refuses to start with less) |
| `TWO_FACTOR_ENCRYPTION_KEY` | `openssl rand -hex 32`, exactly 64 hex characters. Encrypts the 2FA secrets: back it up apart from the database |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | from Google ([Set up Google sign-in](../how-to/google-sign-in)); without Google sign-in any placeholder, the backend needs a value |

## The first Superuser

| Variable | What to put in |
|---|---|
| `INITIAL_SUPERUSER_USERNAME` | 7–32 characters |
| `INITIAL_SUPERUSER_EMAIL` | the operator's address |
| `INITIAL_SUPERUSER_PASSWORD` | 7–32 characters; remove it after the first sign-in |
| `INITIAL_SUPERUSER_FIRSTNAME`, `…_LASTNAME` | optional |

The backend creates this account only while there is no Superuser. Later starts change nothing, even with other values.

## Mail

| Variable | Default | What to put in |
|---|---|---|
| `SMTP_HOST` | – | your mail server |
| `SMTP_PORT` | `587` | `587` with STARTTLS, `465` with TLS from the start |
| `SMTP_SECURE` | `false` | `true` for port 465 |
| `SMTP_USER`, `SMTP_PASSWORD` | – | the account's login |
| `EMAIL_FROM` | `"EffSync" <noreply@effsync.local>` | the sender, e.g. `"EffSync <noreply@schule.at>"`; many mail servers accept only their own domain |

## Optional

| Variable | Default | Meaning |
|---|---|---|
| `EFFSYNC_BIND`, `EFFSYNC_PORT` | `127.0.0.1`, `8080` | where the stack listens for the reverse proxy |
| `TZ` | `Europe/Vienna` | the school's time zone: reminder times, deadline days and dates in mails follow it |
| `THROTTLE_LIMIT` | `10` | requests per minute that one client address may make to one API route ([Rate limits](./rate-limits)) |
| `AUTH_THROTTLE_LIMIT` | `20` | the same for sign-in, registration, password and 2FA; failed sign-ins are limited per account on top |
| `JWT_EXPIRATION` | `15m` | how long a sign-in token lasts before the app renews it in the background |
| `TRUST_PROXY` | `2` | how many proxies are in front of the backend: yours and the frontend's nginx |
| `ENABLE_SWAGGER` | `false` | `true` serves the API documentation at `/api`; leave it off in production |
| `BACKUP_HOST_DIR`, `BACKUP_KEEP_DAYS` | `./backups`, `14` | where `run --rm backup` writes, and how many days dumps stay |
| `DOCS_OPERATIONS` | `false` | `true` builds this operations manual into the `docs` image; only for an instance that just staff can reach |
