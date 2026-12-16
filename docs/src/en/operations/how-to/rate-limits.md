---
description: Raise the rate limits for a school network behind one address, and help a user whose account is locked.
owner: Operator (school IT)
lastChecked: 2026-12-15
---

# Adjust the rate limits

The limits and how they count are in [Rate limits](../reference/rate-limits).

## Many users behind one address

If the school's devices reach the server through one public address (NAT, e.g. a server outside the school network), a whole class shares the limits of that address. Users then see "Zu viele Versuche. Bitte warte eine Minute.", many at once.

1. Find the shared address: `$COMPOSE logs frontend | grep ' 429 '` shows the refused requests. The client's address is the last field, in quotes (what your proxy passed on in `X-Forwarded-For`); the first address is your proxy's.
2. Raise the limits in `.env.prod`:
   - `THROTTLE_LIMIT`: well above 10, e.g. the number of users who work at the same time, times 10.
   - `AUTH_THROTTLE_LIMIT`: the largest group that signs in within one minute, e.g. 60 for two classes at the start of a lesson. The limit per account keeps password guessing slow anyway.
3. Apply them:
   ```bash
   $COMPOSE up -d backend
   ```
4. Check: during the next lesson, `$COMPOSE logs --since 1h frontend | grep -c ' 429 '` stays at or near 0.

If every request seems to come from one address even though the users have their own, the proxies don't pass the client's address on: check `TRUST_PROXY` ([Set up the reverse proxy](./reverse-proxy)).

## A locked account

"Zu viele Fehlversuche für dieses Konto. Bitte warte 15 Minuten." means five wrong passwords for this account within 15 minutes.

- It ends by itself 15 minutes after the oldest of the failures. A password reset doesn't shorten it.
- The counts live in the backend's memory: `$COMPOSE restart backend` forgets them for every account at once. Do that only if the user can't wait, and only after you made sure it is them.
- If it happens to one person often without having mistyped, someone may be trying out their password: suggest a strong password and two-factor sign-in.
