---
description: "The routes of Subjects in EffSync's REST API, with their parameters and answers."
---

# Subjects

<!-- generated from docs/openapi.json by docs/scripts/gen-api.mjs: change the backend, then npm run openapi:export (backend) and npm run gen:api (docs) -->

The routes with the tag `subjects`. [The overview](./) explains the sign-in and the errors all routes share.

## `GET /api/subjects` {#get-api-subjects}

List the subjects

**Sign-in:** bearer token

| Answer | Description |
|---|---|
| `200` | – |
| `401` | Kein oder ungültiges Token |
| `403` | Fehlende Rolle oder Berechtigung |

## `POST /api/subjects` {#post-api-subjects}

Create a subject

**Sign-in:** bearer token

**Body** (`application/json`, required): [`CreateSubjectDto`](#schema-createsubjectdto)

| Answer | Description |
|---|---|
| `201` | – |
| `401` | Kein oder ungültiges Token |
| `403` | Fehlende Rolle oder Berechtigung |

## `GET /api/subjects/{id}` {#get-api-subjects-id}

One subject

**Sign-in:** bearer token

| Parameter | In | Type | Required | Description |
|---|---|---|---|---|
| `id` | path | number | yes | the subject's id |

| Answer | Description |
|---|---|
| `200` | – |
| `401` | Kein oder ungültiges Token |
| `403` | Fehlende Rolle oder Berechtigung |

## `PATCH /api/subjects/{id}` {#patch-api-subjects-id}

Change a subject

**Sign-in:** bearer token

| Parameter | In | Type | Required | Description |
|---|---|---|---|---|
| `id` | path | number | yes | the subject's id |

**Body** (`application/json`, required): [`UpdateSubjectDto`](#schema-updatesubjectdto)

| Answer | Description |
|---|---|
| `200` | – |
| `401` | Kein oder ungültiges Token |
| `403` | Fehlende Rolle oder Berechtigung |

## `DELETE /api/subjects/{id}` {#delete-api-subjects-id}

Delete a subject

**Sign-in:** bearer token

| Parameter | In | Type | Required | Description |
|---|---|---|---|---|
| `id` | path | number | yes | the subject's id |

| Answer | Description |
|---|---|
| `200` | – |
| `401` | Kein oder ungültiges Token |
| `403` | Fehlende Rolle oder Berechtigung |

## Schemas

### `CreateSubjectDto` {#schema-createsubjectdto}

| Field | Type | Required | Constraints | Description |
|---|---|---|---|---|
| `name` | string | yes | max length 100 | The subject's name. |
| `short_name` | string | no | max length 20 | The short name, such as POS. |

### `UpdateSubjectDto` {#schema-updatesubjectdto}

| Field | Type | Required | Constraints | Description |
|---|---|---|---|---|
| `name` | string | no | max length 100 | The subject's name. |
| `short_name` | string | no | max length 20 | The short name, such as POS. |
