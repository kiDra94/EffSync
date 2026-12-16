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
| `subject_id` | query | number | no | Only the notes of this subject |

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
| `id` | path | number | yes | the note's id |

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
| `id` | path | number | yes | the note's id |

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
| `id` | path | number | yes | the note's id |

| Answer | Description |
|---|---|
| `200` | – |
| `401` | Kein oder ungültiges Token |
| `403` | Fehlende Rolle oder Berechtigung |

## Schemas

### `CreateNoteDto` {#schema-createnotedto}

| Field | Type | Required | Constraints | Description |
|---|---|---|---|---|
| `title` | string | yes | – | The note's title. |
| `description` | string | yes | – | The note's text. |
| `subject_id` | number | no | – | The subject the note belongs to. |
| `priority_id` | number | no | – | The priority by its id; wins over priority. |
| `priority` | `low` \| `medium` \| `high` | no | – | The priority by its name, when priority_id is left out. |

### `UpdateNoteDto` {#schema-updatenotedto}

No fields.
