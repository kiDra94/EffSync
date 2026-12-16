---
description: Change a secret of the installation after a leak or on schedule, and end every session.
owner: Operator (school IT)
lastChecked: 2026-12-15
---

# Change a secret

Back up `.env.prod` before you change it, and keep the old value until the new one works.

## JWT_SECRET

1. Set a new one: `openssl rand -hex 32` into `JWT_SECRET` in `.env.prod`.
2. Apply it:
   ```bash
   $COMPOSE up -d backend
   ```
Sign-in tokens signed with the old secret stop working at once. The app gets new ones through the session cookie, so users notice nothing. After a leak, also [end all sessions](#end-all-sessions).

## POSTGRES_PASSWORD

The database reads it only when its volume is created, so change it in the database first:

```bash
$COMPOSE exec db psql -U effsync -d effsync -c "ALTER USER effsync PASSWORD '<new>';"
```

Then put the new value into `.env.prod` and apply it with `$COMPOSE up -d`.

## SMTP_PASSWORD, GOOGLE_CLIENT_SECRET

Change it at the provider (the mail server, the Google Cloud Console), then in `.env.prod`, then `$COMPOSE up -d backend`. Test it: [mail](./mail), step 3; [Google sign-in](./google-sign-in), step 4.

## TWO_FACTOR_ENCRYPTION_KEY

It can't be changed in place: every stored 2FA setup is encrypted with it. A new key means everyone sets up 2FA again: [Reset two-factor sign-in, the key is lost](./reset-2fa#the-key-is-lost) shows how. Store the new key apart from the dumps, e.g. in the school's password manager.

## End all sessions

After a leaked `JWT_SECRET` or a suspected break-in:

```bash
$COMPOSE exec db psql -U effsync -d effsync -c "DELETE FROM refresh_tokens;"
```

Everyone has to sign in again: at once after a reload, at the latest after 15 minutes, when the open tab's token runs out.

## Check

`$COMPOSE ps` shows the backend `healthy`, and you can sign in.
