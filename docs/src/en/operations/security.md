---
description: Network, secrets, accounts and roles, rate limits, headers, uploads, sessions, updates and data protection.
---

# Security

EffSync had a security review with live tests in December 2026 (`SECURITY_REVIEW.md` in the repository); its findings are fixed. This page is what the operator has to keep right.

## Network

- Only the frontend's nginx has a port, bound to `127.0.0.1:8080`. The database and the backend have none.
- TLS ends at your reverse proxy ([Setup](./setup#the-reverse-proxy)). Let it send `Strict-Transport-Security`, so browsers don't try plain HTTP again.
- The backend redirects every request that didn't come over HTTPS (by `X-Forwarded-Proto`) to `PUBLIC_URL` with `308`.
- `TRUST_PROXY=2`: the backend takes the client's address from `X-Forwarded-For` through two proxies (yours and nginx). With a further proxy in front, raise it by one; with one too many, a client could choose its own address for the rate limits.

## Secrets

| Secret | If it leaks | Changing it |
|---|---|---|
| `JWT_SECRET` | sign-in tokens can be forged | set a new one, `$COMPOSE up -d backend`. Tokens signed with the old one stop working within 15 minutes; the app gets new ones through the session cookie, users notice nothing. To end all sessions as well, see [below](#sessions) |
| `TWO_FACTOR_ENCRYPTION_KEY` | with a database dump, 2FA secrets can be read | can't be changed in place: a new key makes every stored 2FA unreadable. Set a new key, delete all 2FA setups (`DELETE FROM user_two_factor;`) and ask the users to set it up again |
| `POSTGRES_PASSWORD` | only reachable on the stack's network | `ALTER USER effsync PASSWORD '…';` in the database, then the new value in `.env.prod` and `$COMPOSE up -d` |
| `SMTP_PASSWORD`, `GOOGLE_CLIENT_SECRET` | mails in the school's name, Google sign-in misused | change it at the provider, then in `.env.prod`, then `$COMPOSE up -d backend` |

- `.env.prod` stays `chmod 600`, owned by the operator, and out of git.
- Keep a copy of `TWO_FACTOR_ENCRYPTION_KEY` apart from the dumps, e.g. in the school's password manager. Without it, a restored database has no usable 2FA.
- `INITIAL_SUPERUSER_PASSWORD` comes out of `.env.prod` after the first sign-in.

## Accounts and roles

| Role | Can |
|---|---|
| Student (Schüler) | their own and shared tasks, submissions, grades, chat, documents, notes |
| Teacher (Lehrer) | also creates tasks for classes, grades submissions, sees the classes |
| Admin | also manages users, classes, subjects, rooms, departments; reads the audit log |
| Superuser | everything; also decides which rights each role has; only a Superuser changes another Superuser |

- Registration is open, with e-mail confirmation; new accounts are students. Admins give other roles under "Benutzer & Rechte".
- Keep the number of Superusers small (two, so one can help the other) and both with 2FA.
- Deleting an account deletes the person's record (GDPR); their messages and task work stay, under a placeholder user without a name.

**A user lost their phone with the authenticator:** there are no recovery codes. An admin with the right "manage_users" resets it in the administration ("2FA zurücksetzen" on the account, which calls `DELETE /api/users/<id>/two-factor`). If no admin can sign in, the operator removes it in the database:

```bash
$COMPOSE exec db psql -U effsync -d effsync -c \
  "DELETE FROM user_two_factor WHERE user_id = (SELECT user_id FROM users WHERE username = '<name>');"
```

The user then signs in with the password alone and can set 2FA up again.

## Rate limits

The backend counts requests per client address and per API route, each in a window of one minute:

| Route | Limit |
|---|---|
| sign-in, registration, "forgot password", password change | `AUTH_THROTTLE_LIMIT`, default 20 per minute |
| 2FA: turn on, turn off, the code at sign-in | `AUTH_THROTTLE_LIMIT`, default 20 per minute; after 5 wrong codes in a row, 15 minutes locked |
| document upload, profile picture | 5 per minute |
| every other route | `THROTTLE_LIMIT`, default 10 per minute |

Above the limit the answer is `429`, and the app says "Zu viele Versuche. Bitte warte eine Minute."

On top, the backend counts **failed sign-ins per account**, whatever the address and whether username or e-mail was typed: after 5 in 15 minutes the account is refused, also with the right password, until the oldest failure is 15 minutes old. The app then says "Zu viele Fehlversuche für dieses Konto. Bitte warte 15 Minuten." A successful sign-in starts from zero. The counts live in the backend's memory; a restart forgets them. So a higher `AUTH_THROTTLE_LIMIT` for a whole class doesn't let anyone try out one person's password.

::: warning Many users behind one address
The limits count per address. If the school's devices reach the server through one public address (NAT, e.g. a server outside the school network), a whole class shares them:
- Raise `THROTTLE_LIMIT` well above 10, e.g. to the number of users who work at the same time times 10.
- Raise `AUTH_THROTTLE_LIMIT` to the largest group that signs in within one minute, e.g. 60 for two classes at the start of a lesson. The limit per account keeps guessing slow anyway.
:::

## Headers and the browser

nginx sends a Content Security Policy with the app: scripts only from the app itself, no frames, no plugins. It also sends `X-Frame-Options: DENY`, `nosniff`, a referrer policy and a permissions policy. The manuals under `/help/` have their own, equally strict policy. The API sends its own headers (helmet). Check them with `curl -sI https://effsync.schule.at/`.

The API documentation (Swagger) is off in production. `ENABLE_SWAGGER=true` turns it on; it lists every route but grants nothing without a sign-in.

## Uploads

- At most 25 MB per file (profile pictures 1 MB). PDF, images, office documents, text and tables; no HTML, SVG or programs.
- PDFs and images must really be what their extension says.
- Files are served only to signed-in users who may see them, and as downloads or in a sandbox: an uploaded file can't run script in the app.
- They are stored in the database, so every dump holds them; nothing of them lies in a web server's folder.

## Sessions

- A sign-in gives a token for 15 minutes (kept in the page's memory) and a session cookie for 7 days (`httpOnly`, `SameSite=Strict`, `Secure`). Each use of the cookie replaces it.
- Users see their sessions in the profile (tab "Sitzungen") and can end them. Changing the password ends all other sessions; turning on 2FA ends all of them, the current one included. Roles and rights are read from the database on every request, so an admin's change applies at once.
- **End all sessions** (e.g. after a leaked `JWT_SECRET` or a suspected break-in): `$COMPOSE exec db psql -U effsync -d effsync -c "DELETE FROM refresh_tokens;"`. Everyone signs in again within 15 minutes.

## Updates

- Install new versions of EffSync promptly ([Operating](./operating#update)); they include the dependency updates.
- Rebuild with `--pull` once a month for the base images' security fixes.
- Keep the server's own packages and Docker updated.

## Data protection

- The database (with the uploaded files) holds personal data of students: names, addresses, grades, messages. The same goes for every dump: encrypt off-site copies and keep only as many as needed (`BACKUP_KEEP_DAYS`).
- The logs name e-mail addresses when a mail was sent. Docker keeps logs until the container is removed: limit them ([Monitoring and logs](./monitoring#logs)).
- The app loads nothing from other servers: no fonts, no analytics, no external scripts. The manuals don't either. Only Google sign-in talks to Google, and only when a user chooses it.
