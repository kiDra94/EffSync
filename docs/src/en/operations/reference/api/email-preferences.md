---
description: "The routes of E-Mail Preferences in EffSync's REST API, with their parameters and answers."
---

# E-Mail Preferences

<!-- generated from docs/openapi.json by docs/scripts/gen-api.mjs: change the backend, then npm run openapi:export (backend) and npm run gen:api (docs) -->

The routes with the tag `email-preferences`. [The overview](./) explains the sign-in and the errors all routes share.

## `GET /api/email-preferences` {#get-api-email-preferences}

The requester's e-mail preferences (created with defaults)

**Sign-in:** bearer token

| Answer | Description |
|---|---|
| `200` | – |
| `401` | Kein oder ungültiges Token |
| `403` | Fehlende Rolle oder Berechtigung |

## `PUT /api/email-preferences` {#put-api-email-preferences}

Change the requester's e-mail preferences

**Sign-in:** bearer token

**Body** (`application/json`, required): [`EmailPreferencesDto`](#schema-emailpreferencesdto)

| Answer | Description |
|---|---|
| `200` | – |
| `401` | Kein oder ungültiges Token |
| `403` | Fehlende Rolle oder Berechtigung |

## Schemas

### `EmailPreferencesDto` {#schema-emailpreferencesdto}

| Field | Type | Required | Constraints | Description |
|---|---|---|---|---|
| `email_on_comment` | boolean | no | – | #161: a mail for every new comment on the user's tasks; off by default, and replaced by the digest while it is on |
| `email_digest` | boolean | no | – | #161: one mail at 07:00 (Vienna) with the unread notifications since the last one |
| `digest_frequency` | `daily` \| `weekly` | no | – | #161: daily, or weekly on Mondays |
| `email_on_deadline` | boolean | no | – | A reminder mail before a deadline of the user's tasks; on by default. |
| `email_on_mention` | boolean | no | – | A mail when someone mentions the user with @username. |
