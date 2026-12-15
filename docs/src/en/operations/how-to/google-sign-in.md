---
description: Set up "Mit Google anmelden" with an OAuth client in the Google Cloud Console.
owner: Operator (school IT)
lastChecked: 2026-12-15
---

# Set up Google sign-in

1. In the [Google Cloud Console](https://console.cloud.google.com/), create a project, and under "APIs & Services → Credentials" an "OAuth client ID" of type "Web application".
2. Authorized redirect URI: `PUBLIC_URL/api/auth/google/callback`, e.g. `https://effsync.schule.at/api/auth/google/callback`. It is the only one EffSync uses, also for setting a new password through Google.
3. Put the client ID and secret into `.env.prod` (`GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`) and apply them:
   ```bash
   $COMPOSE up -d backend
   ```
4. Check: sign out, click "Mit Google anmelden" and sign in with a Google account. You are back in the app.

A Google account whose address already has an EffSync account is linked to it. That account's password is cleared then, its sessions end and its 2FA is reset, so that nobody can register an address before its owner signs in with Google.

If Google answers `redirect_uri_mismatch`, the URI in step 2 isn't exactly `PUBLIC_URL/api/auth/google/callback` ([Troubleshooting](./troubleshooting#google-sign-in-fails)).
