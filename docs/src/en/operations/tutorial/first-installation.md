---
description: From an empty server to a running, checked EffSync installation, step by step.
---

# First installation

This tutorial takes you from an empty Linux server to an EffSync installation that you have signed in to, sent a mail from and backed up. It takes about an hour. Every step builds on the one before. Do them in order, and only change what a step tells you to.

## What you need

- A Linux server with Docker Engine and the Compose plugin v2.17 or later (`docker compose version`). Two CPU cores, 2 GB RAM and 10 GB of disk are enough for a school; uploads and backups need more over time.
- A domain name, e.g. `effsync.schule.at`, and a reverse proxy with a TLS certificate for it, e.g. nginx with Let's Encrypt or Caddy. EffSync itself speaks plain HTTP on `127.0.0.1:8080` and expects the proxy in front.
- An SMTP account for the mails (sign-up confirmation, password reset, reminders, digests).
- `git`.

The images are built on the server from the repository. There is no registry to pull from.

## 1. Fetch the code

```bash
git clone <repository> /opt/effsync && cd /opt/effsync
cp .env.prod.example .env.prod && chmod 600 .env.prod
```

`.env.prod` holds your configuration and its secrets. It stays on the server: git ignores it.

## 2. Fill in the required values

Open `.env.prod` and set these. Everything else can keep its default for now; [Configuration](../reference/configuration) lists all variables.

```bash
openssl rand -hex 24   # for POSTGRES_PASSWORD
openssl rand -hex 32   # for JWT_SECRET
openssl rand -hex 32   # for TWO_FACTOR_ENCRYPTION_KEY (another one)
```

| Variable | Value |
|---|---|
| `PUBLIC_URL` | your address as the browser sees it, e.g. `https://effsync.schule.at`, without a slash at the end |
| `POSTGRES_PASSWORD`, `JWT_SECRET`, `TWO_FACTOR_ENCRYPTION_KEY` | the three random values from above |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | any placeholder for now; [Google sign-in](../how-to/google-sign-in) sets real ones |
| `INITIAL_SUPERUSER_USERNAME`, `…_EMAIL`, `…_PASSWORD` | the first account, yours: 7–32 characters for name and password |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASSWORD`, `EMAIL_FROM` | your mail account ([Set up mail](../how-to/mail) explains the combinations) |

Copy `TWO_FACTOR_ENCRYPTION_KEY` into the school's password manager now. Without it, a restored database has no usable two-factor sign-in ([why](../explanation/security-model#secrets)).

## 3. Start the stack

```bash
docker compose -f docker-compose.prod.yml --env-file .env.prod up -d --build
```

The first build takes a few minutes. Then set a short name for the command, which the rest of the manual uses too, and watch the services come up:

```bash
COMPOSE='docker compose -f docker-compose.prod.yml --env-file .env.prod'
$COMPOSE ps
```

After about a minute every service shows `healthy`. If `up` ends with `dependency failed to start: container effsync-backend-1 is unhealthy`, or the backend keeps restarting, its log says why: `$COMPOSE logs backend` ([Troubleshooting](../how-to/troubleshooting#the-app-answers-502-bad-gateway)). Fix the value, then run the same `up` again.

## 4. Put the reverse proxy in front

Forward your domain to `127.0.0.1:8080` as [Set up the reverse proxy](../how-to/reverse-proxy) shows, with nginx or Caddy. Then, from any machine:

```bash
curl -fsS https://effsync.schule.at/api/health
```

The answer is `{"status":"ok"}`.

## 5. Sign in

1. Open your address in the browser and sign in as `INITIAL_SUPERUSER_USERNAME`.
2. Change the password in the profile.
3. Empty the three values `INITIAL_SUPERUSER_USERNAME`, `…_EMAIL` and `…_PASSWORD` in `.env.prod` (keep the names, `INITIAL_SUPERUSER_PASSWORD=`) and run `$COMPOSE up -d backend`, so the running container no longer holds the password. All three or none: with only the password gone, the backend refuses to start. They are only read while there is no Superuser, so later starts don't need them.
4. Turn on two-factor sign-in for yourself (profile, tab "Sicherheit").

## 6. Check what users will need

- **Mail:** sign out, click "Passwort vergessen?" and enter your address. The mail arrives within a minute.
- **Live chat:** open the chat in two browsers and write in one. The message appears in the other at once.
- **Uploads:** upload a file to the documents and open it.
- **The manual:** the question mark in the top bar opens the user manual.

If one of these fails, its section in [Troubleshooting](../how-to/troubleshooting) says why.

## 7. Make the first backup

```bash
$COMPOSE run --rm backup
sudo ls -lh backups
```

The folder now holds one `effsync-<time>.dump`.

## What you have now

A running EffSync behind HTTPS, with a Superuser who uses two-factor sign-in, working mail, and a first backup. Next:

- Create the administrators and teachers under "Benutzer & Rechte". Students register themselves.
- [Schedule the backups](../how-to/backup#schedule-it) and copy them off the server.
- [Set up monitoring](../how-to/monitoring), and read [Adjust the rate limits](../how-to/rate-limits) if the school's devices share one public address.
- Optional: [Google sign-in](../how-to/google-sign-in).
