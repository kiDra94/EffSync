---
description: "The routes of Permissions in EffSync's REST API, with their parameters and answers."
---

# Permissions

<!-- generated from docs/openapi.json by docs/scripts/gen-api.mjs: change the backend, then npm run openapi:export (backend) and npm run gen:api (docs) -->

The routes with the tag `permissions`. [The overview](./) explains the sign-in and the errors all routes share.

## `GET /api/permissions` {#get-api-permissions}

Returns all available permissions

Requires the permission manage_users.

**Sign-in:** bearer token

| Answer | Description |
|---|---|
| `200` | – |
| `401` | Kein oder ungültiges Token |
| `403` | Fehlende Rolle oder Berechtigung |

## `GET /api/permissions/{id}` {#get-api-permissions-id}

Returns one permission with its details

Requires the permission manage_users.

**Sign-in:** bearer token

| Parameter | In | Type | Required | Description |
|---|---|---|---|---|
| `id` | path | string | yes | the permission's id |

| Answer | Description |
|---|---|
| `200` | – |
| `401` | Kein oder ungültiges Token |
| `403` | Fehlende Rolle oder Berechtigung |
