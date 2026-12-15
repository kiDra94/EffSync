---
description: "The routes of Personal Notes in EffSync's REST API, with their parameters and answers."
---

# Personal Notes

<!-- generated from docs/openapi.json by docs/scripts/gen-api.mjs: change the backend, then npm run openapi:export (backend) and npm run gen:api (docs) -->

The routes with the tag `notes`. [The overview](./) explains the sign-in and the errors all routes share.

## `GET /api/notes` {#get-api-notes}

List the notes

**Sign-in:** bearer token

| Parameter | In | Type | Required | Description |
|---|---|---|---|---|
| `subject_id` | query | string | no | – |

| Answer | Description |
|---|---|
| `200` | – |
| `401` | Kein oder ungültiges Token |
| `403` | Fehlende Rolle oder Berechtigung |

## `POST /api/notes` {#post-api-notes}

Create a note

**Sign-in:** bearer token

**Body** (`application/json`, required): [`CreateNoteDto`](#schema-createnotedto)

| Answer | Description |
|---|---|
| `201` | – |
| `401` | Kein oder ungültiges Token |
| `403` | Fehlende Rolle oder Berechtigung |

## `GET /api/notes/{id}` {#get-api-notes-id}

One note

**Sign-in:** bearer token

| Parameter | In | Type | Required | Description |
|---|---|---|---|---|
| `id` | path | number | yes | – |

| Answer | Description |
|---|---|
| `200` | – |
| `401` | Kein oder ungültiges Token |
| `403` | Fehlende Rolle oder Berechtigung |

## `PATCH /api/notes/{id}` {#patch-api-notes-id}

Change a note

**Sign-in:** bearer token

| Parameter | In | Type | Required | Description |
|---|---|---|---|---|
| `id` | path | number | yes | – |

**Body** (`application/json`, required): [`UpdateNoteDto`](#schema-updatenotedto)

| Answer | Description |
|---|---|
| `200` | – |
| `401` | Kein oder ungültiges Token |
| `403` | Fehlende Rolle oder Berechtigung |

## `DELETE /api/notes/{id}` {#delete-api-notes-id}

Delete a note

**Sign-in:** bearer token

| Parameter | In | Type | Required | Description |
|---|---|---|---|---|
| `id` | path | number | yes | – |

| Answer | Description |
|---|---|
| `200` | – |
| `401` | Kein oder ungültiges Token |
| `403` | Fehlende Rolle oder Berechtigung |

## Schemas

### `CreateNoteDto` {#schema-createnotedto}

| Field | Type | Required | Constraints | Description |
|---|---|---|---|---|
| `title` | string | yes | – | – |
| `description` | string | yes | – | – |
| `subject_id` | number | no | – | – |
| `priority_id` | number | no | – | – |
| `priority` | `low` \| `medium` \| `high` | no | – | – |

### `UpdateNoteDto` {#schema-updatenotedto}

No fields.
