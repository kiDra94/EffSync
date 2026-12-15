---
description: The request limits per client address and the limit of failed sign-ins per account.
---

# Rate limits

## Per client address

The backend counts requests per client address and per API route, each in a window of one minute:

| Route | Limit |
|---|---|
| sign-in, registration, "forgot password", password change | `AUTH_THROTTLE_LIMIT`, default 20 per minute |
| 2FA: turn on, turn off, the code at sign-in | `AUTH_THROTTLE_LIMIT`, default 20 per minute; after 5 wrong codes in a row, 15 minutes locked |
| document upload, profile picture | 5 per minute |
| every other route | `THROTTLE_LIMIT`, default 10 per minute |

Above the limit the answer is `429`, and the app says "Zu viele Versuche. Bitte warte eine Minute."

The client address comes from `X-Forwarded-For` through `TRUST_PROXY` proxies (default 2: yours and the frontend's nginx).

## Per account

On top, the backend counts **failed sign-ins per account**, whatever the address and whether the username or the e-mail was typed:

| | |
|---|---|
| limit | 5 failed sign-ins in 15 minutes |
| then | the account is refused, also with the right password, until the oldest failure is 15 minutes old |
| answer | `429` with `"error": "ACCOUNT_LOCKED"`; the app says "Zu viele Fehlversuche für dieses Konto. Bitte warte 15 Minuten." |
| reset | a successful sign-in starts from zero; a restart of the backend forgets all counts |
| unknown names | counted the same way, so the answer reveals no account |

So a higher `AUTH_THROTTLE_LIMIT` for a whole class doesn't let anyone try out one person's password. [Adjust the rate limits](../how-to/rate-limits) says when and how to change them.
