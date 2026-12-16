---
description: "The routes of Departments in EffSync's REST API, with their parameters and answers."
---

# Departments

<!-- generated from docs/openapi.json by docs/scripts/gen-api.mjs: change the backend, then npm run openapi:export (backend) and npm run gen:api (docs) -->

The routes with the tag `departments`. [The overview](./) explains the sign-in and the errors all routes share.

## `GET /api/departments` {#get-api-departments}

List the departments

**Sign-in:** bearer token

| Answer | Description |
|---|---|
| `200` | – |
| `401` | Kein oder ungültiges Token |
| `403` | Fehlende Rolle oder Berechtigung |

## `POST /api/departments` {#post-api-departments}

Create a department

**Sign-in:** bearer token

**Body** (`application/json`, required): [`CreateDepartmentDto`](#schema-createdepartmentdto)

| Answer | Description |
|---|---|
| `201` | – |
| `401` | Kein oder ungültiges Token |
| `403` | Fehlende Rolle oder Berechtigung |

## `GET /api/departments/{id}` {#get-api-departments-id}

One department

**Sign-in:** bearer token

| Parameter | In | Type | Required | Description |
|---|---|---|---|---|
| `id` | path | number | yes | the department's id |

| Answer | Description |
|---|---|
| `200` | – |
| `401` | Kein oder ungültiges Token |
| `403` | Fehlende Rolle oder Berechtigung |

## `PATCH /api/departments/{id}` {#patch-api-departments-id}

Change a department

**Sign-in:** bearer token

| Parameter | In | Type | Required | Description |
|---|---|---|---|---|
| `id` | path | number | yes | the department's id |

**Body** (`application/json`, required): [`UpdateDepartmentDto`](#schema-updatedepartmentdto)

| Answer | Description |
|---|---|
| `200` | – |
| `401` | Kein oder ungültiges Token |
| `403` | Fehlende Rolle oder Berechtigung |

## `DELETE /api/departments/{id}` {#delete-api-departments-id}

Delete a department

**Sign-in:** bearer token

| Parameter | In | Type | Required | Description |
|---|---|---|---|---|
| `id` | path | number | yes | the department's id |

| Answer | Description |
|---|---|
| `200` | – |
| `401` | Kein oder ungültiges Token |
| `403` | Fehlende Rolle oder Berechtigung |

## Schemas

### `CreateDepartmentDto` {#schema-createdepartmentdto}

| Field | Type | Required | Constraints | Description |
|---|---|---|---|---|
| `name` | string | yes | max length 100 | The department's name. |

### `UpdateDepartmentDto` {#schema-updatedepartmentdto}

| Field | Type | Required | Constraints | Description |
|---|---|---|---|---|
| `name` | string | no | – | The new name; left out, it stays; never empty. |
