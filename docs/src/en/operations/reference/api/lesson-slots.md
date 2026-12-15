---
description: "The routes of Lesson Slots in EffSync's REST API, with their parameters and answers."
---

# Lesson Slots

<!-- generated from docs/openapi.json by docs/scripts/gen-api.mjs: change the backend, then npm run openapi:export (backend) and npm run gen:api (docs) -->

The routes with the tag `lesson-slots`. [The overview](./) explains the sign-in and the errors all routes share.

## `GET /api/lesson-slots` {#get-api-lesson-slots}

List the lesson slots

**Sign-in:** bearer token

| Answer | Description |
|---|---|
| `200` | – |
| `401` | Kein oder ungültiges Token |
| `403` | Fehlende Rolle oder Berechtigung |

## `POST /api/lesson-slots` {#post-api-lesson-slots}

Create a lesson slot

409 when another lesson of the timetable has the same lesson number or overlapping times on that weekday (lessons may touch); 400 when the end isn't after the start, or the timetable, subject, room or teacher doesn't exist.

**Sign-in:** bearer token

**Body** (`application/json`, required): [`CreateLessonSlotDto`](#schema-createlessonslotdto)

| Answer | Description |
|---|---|
| `201` | – |
| `401` | Kein oder ungültiges Token |
| `403` | Fehlende Rolle oder Berechtigung |

## `GET /api/lesson-slots/mine` {#get-api-lesson-slots-mine}

The signed-in user's lessons: taught (teacher) or through the class schedule (student), with subject, room and class names

Each slot has subject_name, room_name, class_name and teacher_name (first and last name); null where the slot has none.

**Sign-in:** bearer token

| Answer | Description |
|---|---|
| `200` | – |
| `401` | Kein oder ungültiges Token |
| `403` | Fehlende Rolle oder Berechtigung |

## `GET /api/lesson-slots/{id}` {#get-api-lesson-slots-id}

One lesson slot

**Sign-in:** bearer token

| Parameter | In | Type | Required | Description |
|---|---|---|---|---|
| `id` | path | number | yes | the lesson slot's id |

| Answer | Description |
|---|---|
| `200` | – |
| `401` | Kein oder ungültiges Token |
| `403` | Fehlende Rolle oder Berechtigung |

## `PATCH /api/lesson-slots/{id}` {#patch-api-lesson-slots-id}

Change a lesson slot

409 when another lesson of the timetable has the same lesson number or overlapping times on that weekday (lessons may touch); 400 when the end isn't after the start, or the timetable, subject, room or teacher doesn't exist.

**Sign-in:** bearer token

| Parameter | In | Type | Required | Description |
|---|---|---|---|---|
| `id` | path | number | yes | the lesson slot's id |

**Body** (`application/json`, required): [`UpdateLessonSlotDto`](#schema-updatelessonslotdto)

| Answer | Description |
|---|---|
| `200` | – |
| `401` | Kein oder ungültiges Token |
| `403` | Fehlende Rolle oder Berechtigung |

## `DELETE /api/lesson-slots/{id}` {#delete-api-lesson-slots-id}

Delete a lesson slot

**Sign-in:** bearer token

| Parameter | In | Type | Required | Description |
|---|---|---|---|---|
| `id` | path | number | yes | the lesson slot's id |

| Answer | Description |
|---|---|
| `200` | – |
| `401` | Kein oder ungültiges Token |
| `403` | Fehlende Rolle oder Berechtigung |

## Schemas

### `CreateLessonSlotDto` {#schema-createlessonslotdto}

| Field | Type | Required | Constraints | Description |
|---|---|---|---|---|
| `schedule_id` | number | yes | – | The timetable the lesson belongs to. |
| `subject_id` | number | no | – | The lesson's subject. |
| `teacher_id` | number | no | – | The teacher who gives the lesson. |
| `room_id` | number | no | – | The room of the lesson. |
| `day_of_week` | number | yes | minimum 1, maximum 7 | The weekday, 1 (Monday) to 7 (Sunday). |
| `lesson_number` | number | yes | minimum 1 | The lesson's number in the day; the first lesson is 1. |
| `start_time` | string | no | – | When the lesson starts, as an ISO 8601 time; only the time of day counts. |
| `end_time` | string | no | – | When the lesson ends, as an ISO 8601 time; only the time of day counts. |

### `UpdateLessonSlotDto` {#schema-updatelessonslotdto}

No fields.
