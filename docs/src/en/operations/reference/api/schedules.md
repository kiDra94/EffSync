---
description: "The routes of Schedules in EffSync's REST API, with their parameters and answers."
---

# Schedules

<!-- generated from docs/openapi.json by docs/scripts/gen-api.mjs: change the backend, then npm run openapi:export (backend) and npm run gen:api (docs) -->

The routes with the tag `schedules`. [The overview](./) explains the sign-in and the errors all routes share.

## `GET /api/schedules` {#get-api-schedules}

List the schedules

Newest first, with classes and lesson_slots; each slot has teacher_name (first and last name, null without a teacher).

**Sign-in:** bearer token

| Answer | Description |
|---|---|
| `200` | – |
| `401` | Kein oder ungültiges Token |
| `403` | Fehlende Rolle oder Berechtigung |

## `POST /api/schedules` {#post-api-schedules}

Create a schedule

**Sign-in:** bearer token

**Body** (`application/json`, required): [`CreateScheduleDto`](#schema-createscheduledto)

| Answer | Description |
|---|---|
| `201` | – |
| `401` | Kein oder ungültiges Token |
| `403` | Fehlende Rolle oder Berechtigung |

## `GET /api/schedules/{id}` {#get-api-schedules-id}

One schedule

With its classes (their students) and lesson_slots; each slot has teacher_name (null without a teacher).

**Sign-in:** bearer token

| Parameter | In | Type | Required | Description |
|---|---|---|---|---|
| `id` | path | number | yes | the schedule's id |

| Answer | Description |
|---|---|
| `200` | – |
| `401` | Kein oder ungültiges Token |
| `403` | Fehlende Rolle oder Berechtigung |

## `PATCH /api/schedules/{id}` {#patch-api-schedules-id}

Change a schedule

**Sign-in:** bearer token

| Parameter | In | Type | Required | Description |
|---|---|---|---|---|
| `id` | path | number | yes | the schedule's id |

**Body** (`application/json`, required): [`UpdateScheduleDto`](#schema-updatescheduledto)

| Answer | Description |
|---|---|
| `200` | – |
| `401` | Kein oder ungültiges Token |
| `403` | Fehlende Rolle oder Berechtigung |

## `DELETE /api/schedules/{id}` {#delete-api-schedules-id}

Delete a schedule

**Sign-in:** bearer token

| Parameter | In | Type | Required | Description |
|---|---|---|---|---|
| `id` | path | number | yes | the schedule's id |

| Answer | Description |
|---|---|
| `200` | – |
| `401` | Kein oder ungültiges Token |
| `403` | Fehlende Rolle oder Berechtigung |

## Schemas

### `CreateScheduleDto` {#schema-createscheduledto}

| Field | Type | Required | Constraints | Description |
|---|---|---|---|---|
| `name` | string | yes | – | The timetable's name. |
| `valid_from` | string | no | – | The first day it is valid; before valid_to. |
| `valid_to` | string | no | – | The last day it is valid. |

### `UpdateScheduleDto` {#schema-updatescheduledto}

No fields.
