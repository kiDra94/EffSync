---
description: "The routes of Classes and their Members in EffSync's REST API, with their parameters and answers."
---

# Classes and their Members

<!-- generated from docs/openapi.json by docs/scripts/gen-api.mjs: change the backend, then npm run openapi:export (backend) and npm run gen:api (docs) -->

The routes with the tag `classes`. [The overview](./) explains the sign-in and the errors all routes share.

## `GET /api/classes` {#get-api-classes}

List the classes

**Sign-in:** bearer token

| Answer | Description |
|---|---|
| `200` | – |
| `401` | Kein oder ungültiges Token |
| `403` | Fehlende Rolle oder Berechtigung |

## `POST /api/classes` {#post-api-classes}

Create a class

**Sign-in:** bearer token

**Body** (`application/json`, required): [`CreateClassDto`](#schema-createclassdto)

| Answer | Description |
|---|---|
| `201` | – |
| `401` | Kein oder ungültiges Token |
| `403` | Fehlende Rolle oder Berechtigung |

## `GET /api/classes/assignable` {#get-api-classes-assignable}

The students and teachers a class can get (names only; staff only).

**Sign-in:** bearer token

| Answer | Description |
|---|---|
| `200` | – |
| `401` | Kein oder ungültiges Token |
| `403` | Fehlende Rolle oder Berechtigung |

## `GET /api/classes/{id}` {#get-api-classes-id}

One class

**Sign-in:** bearer token

| Parameter | In | Type | Required | Description |
|---|---|---|---|---|
| `id` | path | number | yes | the class's id |

| Answer | Description |
|---|---|
| `200` | – |
| `401` | Kein oder ungültiges Token |
| `403` | Fehlende Rolle oder Berechtigung |

## `PATCH /api/classes/{id}` {#patch-api-classes-id}

Change a class

**Sign-in:** bearer token

| Parameter | In | Type | Required | Description |
|---|---|---|---|---|
| `id` | path | number | yes | the class's id |

**Body** (`application/json`, required): [`UpdateClassDto`](#schema-updateclassdto)

| Answer | Description |
|---|---|
| `200` | – |
| `401` | Kein oder ungültiges Token |
| `403` | Fehlende Rolle oder Berechtigung |

## `DELETE /api/classes/{id}` {#delete-api-classes-id}

Delete a class

**Sign-in:** bearer token

| Parameter | In | Type | Required | Description |
|---|---|---|---|---|
| `id` | path | number | yes | the class's id |

| Answer | Description |
|---|---|
| `200` | – |
| `401` | Kein oder ungültiges Token |
| `403` | Fehlende Rolle oder Berechtigung |

## `PUT /api/classes/{id}/students` {#put-api-classes-id-students}

Replace the class's students (manage_classes or a teacher of the class)

**Sign-in:** bearer token

| Parameter | In | Type | Required | Description |
|---|---|---|---|---|
| `id` | path | number | yes | the class's id |

**Body** (`application/json`, required): [`ReplaceClassStudentsDto`](#schema-replaceclassstudentsdto)

| Answer | Description |
|---|---|
| `200` | – |
| `401` | Kein oder ungültiges Token |
| `403` | Fehlende Rolle oder Berechtigung |

## `PUT /api/classes/{id}/teachers` {#put-api-classes-id-teachers}

Replace the class's teachers (manage_classes or a teacher of the class)

**Sign-in:** bearer token

| Parameter | In | Type | Required | Description |
|---|---|---|---|---|
| `id` | path | number | yes | the class's id |

**Body** (`application/json`, required): [`ReplaceClassTeachersDto`](#schema-replaceclassteachersdto)

| Answer | Description |
|---|---|
| `200` | – |
| `401` | Kein oder ungültiges Token |
| `403` | Fehlende Rolle oder Berechtigung |

## Schemas

### `CreateClassDto` {#schema-createclassdto}

| Field | Type | Required | Constraints | Description |
|---|---|---|---|---|
| `name` | string | yes | – | The class's name, such as 5AHIT. |
| `department_id` | number | no | – | The department the class belongs to. |
| `head_teacher_id` | number | no | – | The class's head teacher. |
| `schedule_id` | number | no | – | The class's timetable. |

### `UpdateClassDto` {#schema-updateclassdto}

| Field | Type | Required | Constraints | Description |
|---|---|---|---|---|
| `name` | string | no | – | The new name; left out, it stays; never empty. |

### `ReplaceClassStudentsDto` {#schema-replaceclassstudentsdto}

| Field | Type | Required | Constraints | Description |
|---|---|---|---|---|
| `student_ids` | number[] | yes | – | Every student of the class afterwards; one that is left out leaves the class. |

### `ReplaceClassTeachersDto` {#schema-replaceclassteachersdto}

| Field | Type | Required | Constraints | Description |
|---|---|---|---|---|
| `teacher_ids` | number[] | yes | – | Every teacher of the class afterwards; one that is left out leaves the class. |
