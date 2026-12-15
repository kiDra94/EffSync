---
description: Reset a user's two-factor sign-in after a lost authenticator, and everyone's after a lost key.
owner: Operator (school IT)
lastChecked: 2026-12-15
---

# Reset two-factor sign-in

There are no recovery codes. A user without their authenticator needs a reset; afterwards they sign in with the password alone and can set up 2FA again (profile, tab "Sicherheit").

## One user, by an admin

An admin with the right "manage_users" does it in the app:

1. "Benutzer & Rechte", tab "Konten", choose the person.
2. The account card shows "Zwei-Faktor-Anmeldung: An". Click "2FA zurücksetzen" and confirm.
3. The card shows "Aus".

Nobody resets their own 2FA this way: for your own account, turn it off in the profile, or ask another admin.

## One user, without an admin

If no admin can sign in (e.g. the only Superuser lost their phone):

```bash
$COMPOSE exec db psql -U effsync -d effsync -c \
  "DELETE FROM user_two_factor WHERE user_id = (SELECT user_id FROM users WHERE username = '<name>');"
```

`DELETE 1` means it was reset; `DELETE 0`, that the name is wrong or 2FA wasn't on.

## The key is lost

If `TWO_FACTOR_ENCRYPTION_KEY` is lost or had to be changed, the stored setups can't be read any more, and nobody's codes work:

1. Set a new key: `openssl rand -hex 32` into `TWO_FACTOR_ENCRYPTION_KEY` in `.env.prod`, and a copy into the password manager.
2. Delete all setups and apply the key:
   ```bash
   $COMPOSE exec db psql -U effsync -d effsync -c "DELETE FROM user_two_factor;"
   $COMPOSE up -d backend
   ```
3. Tell the users to set up 2FA again.

## Check

The user signs in without a code.
