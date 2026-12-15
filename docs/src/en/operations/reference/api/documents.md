---
description: "The routes of Document Management in EffSync's REST API, with their parameters and answers."
---

# Document Management

<!-- generated from docs/openapi.json by docs/scripts/gen-api.mjs: change the backend, then npm run openapi:export (backend) and npm run gen:api (docs) -->

The routes with the tag `documents`. [The overview](./) explains the sign-in and the errors all routes share.

## `POST /api/documents/upload` {#post-api-documents-upload}

Upload a document (PDF, images, Office; max. 25 MB), optionally for a task

**Sign-in:** bearer token

**Body** (`application/json`, required): [`UploadDocumentDto`](#schema-uploaddocumentdto)

| Answer | Description |
|---|---|
| `201` | – |
| `401` | Kein oder ungültiges Token |
| `403` | Fehlende Rolle oder Berechtigung |

## `GET /api/documents` {#get-api-documents}

The documents the requester may see

With task_id, only the documents linked to that task, under the same access rules; an empty list for a task without visible documents.

**Sign-in:** bearer token

| Parameter | In | Type | Required | Description |
|---|---|---|---|---|
| `task_id` | query | number | no | Only the documents linked to this task, with the same access rules |

| Answer | Description |
|---|---|
| `200` | – |
| `401` | Kein oder ungültiges Token |
| `403` | Fehlende Rolle oder Berechtigung |

## `GET /api/documents/my-grades` {#get-api-documents-my-grades}

The current student's grades.

**Sign-in:** bearer token

| Answer | Description |
|---|---|
| `200` | – |
| `401` | Kein oder ungültiges Token |
| `403` | Fehlende Rolle oder Berechtigung |

## `GET /api/documents/by-task/{taskId}` {#get-api-documents-by-task-taskid}

The documents linked to a task: for staff and the task's creator.

**Sign-in:** bearer token

| Parameter | In | Type | Required | Description |
|---|---|---|---|---|
| `taskId` | path | number | yes | the task's id |

| Answer | Description |
|---|---|
| `200` | – |
| `401` | Kein oder ungültiges Token |
| `403` | Fehlende Rolle oder Berechtigung |

## `GET /api/documents/{id}/download` {#get-api-documents-id-download}

Download a document

**Sign-in:** bearer token

| Parameter | In | Type | Required | Description |
|---|---|---|---|---|
| `id` | path | number | yes | the document's id |

| Answer | Description |
|---|---|
| `200` | – |
| `401` | Kein oder ungültiges Token |
| `403` | Fehlende Rolle oder Berechtigung |

## `GET /api/documents/{id}` {#get-api-documents-id}

One document

**Sign-in:** bearer token

| Parameter | In | Type | Required | Description |
|---|---|---|---|---|
| `id` | path | number | yes | the document's id |

| Answer | Description |
|---|---|
| `200` | – |
| `401` | Kein oder ungültiges Token |
| `403` | Fehlende Rolle oder Berechtigung |

## `PATCH /api/documents/{id}` {#patch-api-documents-id}

Rename a document

**Sign-in:** bearer token

| Parameter | In | Type | Required | Description |
|---|---|---|---|---|
| `id` | path | number | yes | the document's id |

**Body** (`application/json`, required): [`UpdateDocumentDto`](#schema-updatedocumentdto)

| Answer | Description |
|---|---|
| `200` | – |
| `401` | Kein oder ungültiges Token |
| `403` | Fehlende Rolle oder Berechtigung |

## `DELETE /api/documents/{id}` {#delete-api-documents-id}

Delete a document

**Sign-in:** bearer token

| Parameter | In | Type | Required | Description |
|---|---|---|---|---|
| `id` | path | number | yes | the document's id |

| Answer | Description |
|---|---|
| `200` | – |
| `401` | Kein oder ungültiges Token |
| `403` | Fehlende Rolle oder Berechtigung |

## `PATCH /api/documents/{id}/grade` {#patch-api-documents-id-grade}

Grade a student's document (staff)

**Sign-in:** bearer token

| Parameter | In | Type | Required | Description |
|---|---|---|---|---|
| `id` | path | number | yes | the document's id |

**Body** (`application/json`, required): [`GradeDocumentDto`](#schema-gradedocumentdto)

| Answer | Description |
|---|---|
| `200` | – |
| `401` | Kein oder ungültiges Token |
| `403` | Fehlende Rolle oder Berechtigung |

## `PATCH /api/documents/{id}/allow-resubmit` {#patch-api-documents-id-allow-resubmit}

Lets the student upload again: unlocks the task (staff only).

**Sign-in:** bearer token

| Parameter | In | Type | Required | Description |
|---|---|---|---|---|
| `id` | path | number | yes | the document's id |

**Body** (`application/json`, required): [`AllowResubmitDto`](#schema-allowresubmitdto)

| Answer | Description |
|---|---|
| `200` | – |
| `401` | Kein oder ungültiges Token |
| `403` | Fehlende Rolle oder Berechtigung |

## Schemas

### `UploadDocumentDto` {#schema-uploaddocumentdto}

| Field | Type | Required | Constraints | Description |
|---|---|---|---|---|
| `taskId` | number | no | – | The task the document is handed in for; the uploader must be allowed to link to it. |

### `UpdateDocumentDto` {#schema-updatedocumentdto}

| Field | Type | Required | Constraints | Description |
|---|---|---|---|---|
| `name` | string | yes | max length 255 | The document's new file name. |

### `GradeDocumentDto` {#schema-gradedocumentdto}

| Field | Type | Required | Constraints | Description |
|---|---|---|---|---|
| `grade` | string | no | max length 32 | The grade, as the teacher writes it (such as 1 or sehr gut). |
| `feedback` | string | no | max length 2000 | The teacher's feedback on the submission. |

### `AllowResubmitDto` {#schema-allowresubmitdto}

| Field | Type | Required | Constraints | Description |
|---|---|---|---|---|
| `new_deadline` | string | no | – | the new deadline (ISO date); without it the deadline stays |
