---
description: Known problems of an EffSync installation, how to recognize them and how to fix them.
owner: Operator (school IT)
lastChecked: 2026-12-15
---

# Troubleshooting

Start with `$COMPOSE ps` and the log of the service in question (`$COMPOSE logs --tail=200 backend`). The problems users meet in the app itself are in the user manual's troubleshooting page.

## The app answers 502 Bad Gateway

nginx runs, but the backend doesn't answer. `$COMPOSE ps` shows the backend `restarting` or `unhealthy` (an `up` ends with `dependency failed to start: container effsync-backend-1 is unhealthy`), and its log says why:

| Log line | Fix |
|---|---|
| `Missing required environment variable: …` | the variable is empty in `.env.prod` |
| `JWT_SECRET must be a random value of at least 32 characters` | `openssl rand -hex 32` |
| `TWO_FACTOR_ENCRYPTION_KEY must be 64 hex characters` | `openssl rand -hex 32`; for an existing installation the old key, see [Reset two-factor sign-in](./reset-2fa#the-key-is-lost) |
| `PUBLIC_URL must be the backend's https:// address` | `PUBLIC_URL=https://…` |
| `Set all of INITIAL_SUPERUSER_USERNAME, _EMAIL and _PASSWORD or none` | set all three, or empty all three (after the first start) |
| an error from `prisma migrate deploy` | a migration failed: [roll back](./rollback) to the version before and restore the backup, then report the error |
| `Can't reach database server` | `$COMPOSE ps db`; the database is still starting, or its volume or disk is full |

Right after a start, 502 for up to a minute is normal: the backend migrates and starts.

## Only `/help/` answers 502

The `docs` container isn't running: `$COMPOSE up -d docs`. The app works without it.

## Sign-in loops, or redirects to the wrong address

- **The browser ends up on another address**, or the page reloads endlessly: `PUBLIC_URL` isn't the address in the browser's address bar, or the proxy doesn't send `X-Forwarded-Proto: https`. The backend then takes every request for plain HTTP and redirects it to `PUBLIC_URL`.
- **Signed in, but signed out again after a reload:** the browser reached EffSync under another address than `PUBLIC_URL` (an IP address, a second domain, `http://`). The session cookie is accepted only from `PUBLIC_URL`'s origin. Use that one address, and let the proxy redirect the others to it.

## "Zu viele Versuche. Bitte warte eine Minute."

The rate limits counted too many requests from one address ([Rate limits](../reference/rate-limits)). If it hits many users at once, they share one address (the school's NAT): [Adjust the rate limits](./rate-limits#many-users-behind-one-address).

"Zu viele Fehlversuche für dieses Konto. Bitte warte 15 Minuten." is the limit per account: five wrong passwords for one account within 15 minutes. [Adjust the rate limits, a locked account](./rate-limits#a-locked-account) says what you can do.

The backend counts per client address only if the proxies pass it on: with `TRUST_PROXY` too low, every request seems to come from the proxy, and everyone shares one limit. With your proxy and nginx it is `2`.

## The chat isn't live

Messages appear only after a reload, or the app keeps saying it reconnects: the reverse proxy doesn't pass the WebSocket upgrade. It needs `Upgrade` and `Connection "upgrade"` and a long read timeout ([Set up the reverse proxy](./reverse-proxy)). Check in the browser's developer tools (Network, filter "WS"): `/socket.io/?…transport=websocket` should show status `101`.

## Mails don't arrive

1. Look in the backend's log for the mail: `Email sent successfully` means the SMTP server took it; then it is in the spam folder or the server didn't deliver it. An `ERROR` names the SMTP server's answer.
2. Check `SMTP_HOST`, `SMTP_PORT` and `SMTP_SECURE` (`true` only with port 465), the login, and `EMAIL_FROM`: many servers send only from their own domain.
3. After a change: `$COMPOSE up -d backend`, then "Passwort vergessen?" as a test.

Reminders and digests go only to users who allowed them in their profile (tab "E-Mail").

## Google sign-in fails

- Google says **`redirect_uri_mismatch`**: the redirect URI in the Google Cloud Console must be exactly `PUBLIC_URL/api/auth/google/callback`.
- **Back on the login page with an error** after Google: the sign-in started on another address than it ended on (see the cookie above), or took longer than ten minutes. Start again from the login page.
- `GOOGLE_CLIENT_ID` or the secret are placeholders: Google refuses the client.

## 2FA codes are refused

- **For everyone:** the server's clock is off. A code is valid for 30 seconds, with 30 seconds of tolerance either way. Check `timedatectl` and turn on NTP.
- **For everyone after a restore or a move**, and the app says "Etwas ist schiefgelaufen" after the code: `TWO_FACTOR_ENCRYPTION_KEY` isn't the one the 2FA was set up with. The backend's log shows `Unsupported state or unable to authenticate data` from `AesGcmSecretCipher.decrypt`. Put the old key back; if it is lost, reset everyone's 2FA ([the key is lost](./reset-2fa#the-key-is-lost)).
- **For one user:** their phone's clock is off, or they use an old entry in the authenticator app. An admin resets their 2FA ([Reset two-factor sign-in](./reset-2fa)).

## Uploads fail

- **`413` or the upload stops at once:** the reverse proxy limits the size; set `client_max_body_size 26m` (nginx).
- **"Datei überschreitet das Limit von 25 MB.":** the app's limit.
- **"Erlaubte Formate: …":** the type isn't allowed. The backend also refuses a PDF or image that isn't what its extension says.

## Reminders come at the wrong hour, or dates in mails are a day off

The backend's time zone isn't the school's: set `TZ` in `.env.prod` (default `Europe/Vienna`) and `$COMPOSE up -d backend`. The e-mail digest always runs at 07:00 Vienna time.

## The disk is full

The database stops writing, and with it uploads. `docker system df` and `du -sh backups` show what grew:

- old images after updates: `docker image prune`
- logs without a limit: [Set up monitoring](./monitoring#limit-the-logs)
- too many dumps: lower `BACKUP_KEEP_DAYS` (after the copy off the server)
