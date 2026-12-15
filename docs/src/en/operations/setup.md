---
description: Requirements, the configuration in .env.prod, the first start, the reverse proxy, mail and Google sign-in.
---

# Setup

## Requirements

- A Linux server with Docker Engine and the Compose plugin v2.17 or later (`docker compose version`). Two CPU cores, 2 GB RAM and 10 GB of disk are enough for a school; uploads and backups need more over time.
- A domain name and a reverse proxy with a TLS certificate for it, e.g. nginx with Let's Encrypt or Caddy. EffSync itself speaks plain HTTP on `127.0.0.1:8080` and expects the proxy in front.
- An SMTP account for the mails (sign-up confirmation, password reset, reminders, digests).
- Optional: a Google OAuth client for "Mit Google anmelden".
- `git`, to fetch and update the code.

The images are built on the server from the repository (`up --build`). There is no registry to pull from.

## Configure

```bash
git clone <repository> /opt/effsync && cd /opt/effsync
cp .env.prod.example .env.prod && chmod 600 .env.prod
```

Then fill in `.env.prod`. It stays on the server: git ignores it.

### Required

| Variable | What to put in |
|---|---|
| `PUBLIC_URL` | the public address as the browser sees it, `https://…`, without a slash at the end. The backend redirects plain HTTP there, and the Google callback is built from it |
| `POSTGRES_PASSWORD` | `openssl rand -hex 24`. Read only when the database volume is created: changing it later needs `ALTER USER` in the database too |
| `JWT_SECRET` | `openssl rand -hex 32` (at least 32 characters; the backend refuses to start with less) |
| `TWO_FACTOR_ENCRYPTION_KEY` | `openssl rand -hex 32`, exactly 64 hex characters. Encrypts the 2FA secrets: **back it up apart from the database**, see [Security](./security#secrets) |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | from Google ([below](#google-sign-in)); without Google sign-in any placeholder, the backend needs a value |

### The first Superuser

| Variable | What to put in |
|---|---|
| `INITIAL_SUPERUSER_USERNAME` | 7–32 characters |
| `INITIAL_SUPERUSER_EMAIL` | the operator's address |
| `INITIAL_SUPERUSER_PASSWORD` | 7–32 characters; remove it after the first sign-in |
| `INITIAL_SUPERUSER_FIRSTNAME`, `…_LASTNAME` | optional |

The backend creates this account only while there is no Superuser. Later starts change nothing, even with other values.

### Mail

| Variable | Default | What to put in |
|---|---|---|
| `SMTP_HOST` | – | your mail server |
| `SMTP_PORT` | `587` | `587` with STARTTLS, `465` with TLS from the start |
| `SMTP_SECURE` | `false` | `true` for port 465 |
| `SMTP_USER`, `SMTP_PASSWORD` | – | the account's login |
| `EMAIL_FROM` | `"EffSync" <noreply@effsync.local>` | the sender, e.g. `"EffSync <noreply@schule.at>"`; many mail servers accept only their own domain |

Without working mail, new accounts can't confirm their address and nobody can reset a password. Test it after the first start ([below](#check-the-installation)).

### Optional

| Variable | Default | Meaning |
|---|---|---|
| `EFFSYNC_BIND`, `EFFSYNC_PORT` | `127.0.0.1`, `8080` | where the stack listens for the reverse proxy |
| `TZ` | `Europe/Vienna` | the school's time zone: reminder times, deadline days and dates in mails follow it |
| `THROTTLE_LIMIT` | `10` | requests per minute that one client address may make to one API route; see [Security](./security#rate-limits) before going live |
| `AUTH_THROTTLE_LIMIT` | `20` | the same for sign-in, registration, password and 2FA; failed sign-ins are limited per account on top ([Security](./security#rate-limits)) |
| `JWT_EXPIRATION` | `15m` | how long a sign-in token lasts before the app renews it in the background |
| `TRUST_PROXY` | `2` | how many proxies are in front of the backend: yours and the frontend's nginx. Add one for each further proxy (e.g. a load balancer) |
| `ENABLE_SWAGGER` | `false` | `true` serves the API documentation at `/api`; leave it off in production |
| `BACKUP_HOST_DIR`, `BACKUP_KEEP_DAYS` | `./backups`, `14` | where `run --rm backup` writes, and how many days dumps stay |
| `DOCS_OPERATIONS` | `false` | `true` builds this operations manual into the `docs` image; only for an instance that just staff can reach |

## Start

```bash
docker compose -f docker-compose.prod.yml --env-file .env.prod up -d --build
```

The first build takes a few minutes. The rest of this manual writes `$COMPOSE` for the first part:

```bash
COMPOSE='docker compose -f docker-compose.prod.yml --env-file .env.prod'
$COMPOSE ps        # all services "healthy" after about a minute
```

## The reverse proxy

Forward your domain to `127.0.0.1:8080` and pass the forwarding headers. With nginx:

```nginx
server {
  listen 443 ssl;
  server_name effsync.schule.at;
  # ssl_certificate … (e.g. from certbot)

  add_header Strict-Transport-Security "max-age=31536000" always;

  location / {
    proxy_pass http://127.0.0.1:8080;
    proxy_http_version 1.1;
    proxy_set_header Host $host;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    proxy_set_header X-Forwarded-Proto $scheme;
    # the live connection (Socket.IO)
    proxy_set_header Upgrade $http_upgrade;
    proxy_set_header Connection "upgrade";
    proxy_read_timeout 1h;
    # uploads up to 25 MB
    client_max_body_size 26m;
  }
}
```

With Caddy, `reverse_proxy 127.0.0.1:8080` in the site block is enough; Caddy passes the headers and the WebSocket upgrade itself.

::: warning Keep port 8080 private
The backend trusts `X-Forwarded-For` and `X-Forwarded-Proto` from the two proxies in front of it. Anyone who reaches port 8080 directly can forge them, and with them their address for the rate limits. Leave `EFFSYNC_BIND` on `127.0.0.1`, or behind a firewall if the proxy runs on another machine.
:::

## The first sign-in

1. Open `PUBLIC_URL` and sign in as `INITIAL_SUPERUSER_USERNAME`.
2. Change the password in the profile.
3. Remove `INITIAL_SUPERUSER_PASSWORD` from `.env.prod` and run `$COMPOSE up -d backend`, so the running container no longer holds it. Later starts don't need it: it is only read while there is no Superuser.
4. Turn on two-factor authentication for the Superuser (profile, tab "Sicherheit").
5. Create the administrators and teachers under "Benutzer & Rechte". Students can register themselves; their accounts get the role student.

## Check the installation

```bash
curl -fsS https://effsync.schule.at/api/health          # {"status":"ok"}
curl -fsS https://effsync.schule.at/help/api/v1/pages.json | head -c 200
```

Then in the browser:

- Sign in and out. A sign-in that loops back to the login page usually means `PUBLIC_URL` or `X-Forwarded-Proto` is wrong ([Troubleshooting](./troubleshooting#sign-in-loops-or-redirects-to-the-wrong-address)).
- "Passwort vergessen?" with your address: the mail must arrive.
- Open the chat in two browsers: a message must appear in the other at once. If not, the proxy doesn't pass the WebSocket upgrade.
- Upload a file to the documents and open it.
- Make the first backup ([Backup and restore](./backup)).

## Google sign-in

1. In the [Google Cloud Console](https://console.cloud.google.com/), create a project and under "APIs & Services → Credentials" an "OAuth client ID" of type "Web application".
2. Authorized redirect URI: `PUBLIC_URL/api/auth/google/callback`, e.g. `https://effsync.schule.at/api/auth/google/callback`. It is the only one EffSync uses, also for setting a new password through Google.
3. Put the client ID and secret into `.env.prod` and restart the backend: `$COMPOSE up -d backend`.

A Google account whose address already has an EffSync account is linked to it. The account's password is cleared then, its sessions end and its 2FA is reset, so that nobody can register an address before its owner signs in with Google.
