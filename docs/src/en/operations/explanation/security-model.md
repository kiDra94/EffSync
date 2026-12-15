---
description: How EffSync protects its users and data, and what the operator has to keep right.
---

# Security model

EffSync had a security review with live tests in December 2026 (`SECURITY_REVIEW.md` in the repository); its findings are fixed. This page explains the protections and the operator's part in them. The tasks themselves are runbooks under [How-to guides](../how-to/).

## Network

- Only the frontend's nginx has a port, bound to `127.0.0.1:8080`. The database and the backend have none.
- TLS ends at your reverse proxy. It should send `Strict-Transport-Security`, so browsers don't try plain HTTP again.
- The backend redirects every request that didn't come over HTTPS (by `X-Forwarded-Proto`) to `PUBLIC_URL` with `308`.
- `TRUST_PROXY=2`: the backend takes the client's address from `X-Forwarded-For` through two proxies, yours and nginx. One too many, and a client could choose its own address for the rate limits; that is also why port 8080 must stay private.

## Secrets

| Secret | Protects | If it leaks |
|---|---|---|
| `JWT_SECRET` | the sign-in tokens | tokens can be forged |
| `TWO_FACTOR_ENCRYPTION_KEY` | the 2FA secrets in the database | together with a dump, 2FA secrets can be read |
| `POSTGRES_PASSWORD` | the database | reachable only on the stack's network |
| `SMTP_PASSWORD`, `GOOGLE_CLIENT_SECRET` | mail and Google sign-in | mails in the school's name, Google sign-in misused |

`.env.prod` stays `chmod 600`, owned by the operator, and out of git. `TWO_FACTOR_ENCRYPTION_KEY` is kept apart from the dumps too: a dump next to its key protects nothing, and a dump without its key loses everyone's 2FA. [Change a secret](../how-to/rotate-secrets) has the steps for each.

## Accounts and roles

| Role | Can |
|---|---|
| Student (Schüler) | their own and shared tasks, submissions, grades, chat, documents, notes |
| Teacher (Lehrer) | also creates tasks for classes, grades submissions, sees the classes |
| Admin | also manages users, classes, subjects, rooms, departments; reads the audit log |
| Superuser | everything; also decides which rights each role has; only a Superuser changes another Superuser |

- Registration is open, with e-mail confirmation; new accounts are students. Admins give other roles under "Benutzer & Rechte".
- Keep the number of Superusers small (two, so one can help the other), both with 2FA.
- There are no 2FA recovery codes: an admin resets a user's 2FA, and the operator an admin's ([Reset two-factor sign-in](../how-to/reset-2fa)).
- Deleting an account deletes the person's record (GDPR); their messages and task work stay, under a placeholder user without a name.

## Rate limits

Requests are counted per client address and route, and failed sign-ins per account ([Rate limits](../reference/rate-limits)). The limit per account is what keeps password guessing slow, so the limit per address can be raised for a school network without opening that door.

## Headers and the browser

nginx sends a Content Security Policy with the app: scripts only from the app itself, no frames, no plugins. It also sends `X-Frame-Options: DENY`, `nosniff`, a referrer policy and a permissions policy. The manuals under `/help/` have their own, equally strict policy, and the API sends its own headers (helmet). Check them with `curl -sI https://effsync.schule.at/`.

The API documentation (Swagger UI) is off in production. `ENABLE_SWAGGER=true` turns it on; it lists every route but grants nothing without a sign-in.

## Uploads

- At most 25 MB per file (profile pictures 1 MB). PDF, images, office documents, text and tables; no HTML, SVG or programs.
- PDFs and images must really be what their extension says.
- Files are served only to signed-in users who may see them, and as downloads or in a sandbox: an uploaded file can't run script in the app.
- They are stored in the database, so every dump holds them, and nothing of them lies in a web server's folder.

## Sessions

- A sign-in gives a token for 15 minutes, kept in the page's memory, and a session cookie for 7 days (`httpOnly`, `SameSite=Strict`, `Secure`). Each use of the cookie replaces it.
- Users see their sessions in the profile (tab "Sitzungen") and can end them. Changing the password ends all other sessions; turning on 2FA ends all of them, the current one included.
- Roles and rights are read from the database on every request, so an admin's change applies at once.
- The operator can end every session at once ([Change a secret](../how-to/rotate-secrets#end-all-sessions)).

## Updates

New versions of EffSync bring the dependency updates, and a monthly rebuild with `--pull` the base images' security fixes ([Update](../how-to/update)). The server's own packages and Docker are the operator's to keep updated.

## Data protection

- The database and every dump hold personal data of students: names, addresses, grades, messages. Encrypt off-site copies and keep only as many as needed (`BACKUP_KEEP_DAYS`).
- The logs name e-mail and client addresses. Limit them ([Set up monitoring](../how-to/monitoring#limit-the-logs)).
- The app loads nothing from other servers: no fonts, no analytics, no external scripts, and the manuals don't either. Only Google sign-in talks to Google, and only when a user chooses it.
