---
description: "The routes of Task Management in EffSync's REST API, with their parameters and answers."
---

# Task Management

<!-- generated from docs/openapi.json by docs/scripts/gen-api.mjs: change the backend, then npm run openapi:export (backend) and npm run gen:api (docs) -->

The routes with the tag `tasks`. [The overview](./) explains the sign-in and the errors all routes share.

## `GET /api/tasks` {#get-api-tasks}

List the visible tasks with filters, sorting and paging

**Sign-in:** bearer token

| Parameter | In | Type | Required | Description |
|---|---|---|---|---|
| `status` | query | `TODO` \| `IN_PROGRESS` \| `IN_REVIEW` \| `ON_HOLD` \| `COMPLETED` | no | – |
| `priority_id` | query | number | no | – |
| `assigned_to` | query | number | no | – |
| `created_by` | query | number | no | – |
| `parent_task_id` | query | number | no | 0 for root tasks, ID for specific parent |
| `search` | query | string | no | – |
| `sortBy` | query | `task_id` \| `title` \| `status` \| `progress` \| `deadline` \| `priority_id` \| `assigned_to` \| `created_by` \| `parent_task_id` \| `created_at` \| `updated_at` | no | – |
| `sortOrder` | query | `asc` \| `desc` | no | – |
| `page` | query | number | no | – |
| `limit` | query | number | no | – |
| `includeRelations` | query | boolean | no | – |

| Answer | Description |
|---|---|
| `200` | – |
| `401` | Kein oder ungültiges Token |
| `403` | Fehlende Rolle oder Berechtigung |

## `POST /api/tasks` {#post-api-tasks}

Create a task (the requester is creator and member)

**Sign-in:** bearer token

**Body** (`application/json`, required): [`CreateTaskDto`](#schema-createtaskdto)

| Answer | Description |
|---|---|
| `201` | – |
| `401` | Kein oder ungültiges Token |
| `403` | Fehlende Rolle oder Berechtigung |

## `GET /api/tasks/activity` {#get-api-tasks-activity}

Audit log of all tasks, deleted ones included

**Sign-in:** bearer token

| Parameter | In | Type | Required | Description |
|---|---|---|---|---|
| `user_id` | query | number | no | only entries of this user |
| `action` | query | string | no | part of the action text |
| `from` | query | string (date-time) | no | from this time (ISO 8601) |
| `to` | query | string (date-time) | no | until this time (ISO 8601); a date alone means the end of that day |
| `page` | query | number | no | – |
| `limit` | query | number | no | – |

| Answer | Description |
|---|---|
| `200` | – |
| `401` | Kein oder ungültiges Token |
| `403` | Fehlende Rolle oder Berechtigung |

## `GET /api/tasks/templates` {#get-api-tasks-templates}

The requester's task templates

**Sign-in:** bearer token

| Answer | Description |
|---|---|
| `200` | – |
| `401` | Kein oder ungültiges Token |
| `403` | Fehlende Rolle oder Berechtigung |

## `POST /api/tasks/templates` {#post-api-tasks-templates}

Save a private task template

**Sign-in:** bearer token

**Body** (`application/json`, required): [`CreateTaskTemplateDto`](#schema-createtasktemplatedto)

| Answer | Description |
|---|---|
| `201` | – |
| `401` | Kein oder ungültiges Token |
| `403` | Fehlende Rolle oder Berechtigung |

## `GET /api/tasks/templates/{templateId}` {#get-api-tasks-templates-templateid}

One own template with the tasks created from it

**Sign-in:** bearer token

| Parameter | In | Type | Required | Description |
|---|---|---|---|---|
| `templateId` | path | number | yes | – |

| Answer | Description |
|---|---|
| `200` | – |
| `401` | Kein oder ungültiges Token |
| `403` | Fehlende Rolle oder Berechtigung |

## `PATCH /api/tasks/templates/{templateId}` {#patch-api-tasks-templates-templateid}

Change an own template

**Sign-in:** bearer token

| Parameter | In | Type | Required | Description |
|---|---|---|---|---|
| `templateId` | path | number | yes | – |

**Body** (`application/json`, required): [`UpdateTaskTemplateDto`](#schema-updatetasktemplatedto)

| Answer | Description |
|---|---|
| `200` | – |
| `401` | Kein oder ungültiges Token |
| `403` | Fehlende Rolle oder Berechtigung |

## `DELETE /api/tasks/templates/{templateId}` {#delete-api-tasks-templates-templateid}

Delete an own template (its tasks stay)

**Sign-in:** bearer token

| Parameter | In | Type | Required | Description |
|---|---|---|---|---|
| `templateId` | path | number | yes | – |

| Answer | Description |
|---|---|
| `200` | – |
| `401` | Kein oder ungültiges Token |
| `403` | Fehlende Rolle oder Berechtigung |

## `GET /api/tasks/{id}/tree` {#get-api-tasks-id-tree}

A task with all its subtasks as a tree

**Sign-in:** bearer token

| Parameter | In | Type | Required | Description |
|---|---|---|---|---|
| `id` | path | number | yes | – |

| Answer | Description |
|---|---|
| `200` | – |
| `401` | Kein oder ungültiges Token |
| `403` | Fehlende Rolle oder Berechtigung |

## `GET /api/tasks/{id}` {#get-api-tasks-id}

One visible task

**Sign-in:** bearer token

| Parameter | In | Type | Required | Description |
|---|---|---|---|---|
| `id` | path | number | yes | – |

| Answer | Description |
|---|---|
| `200` | – |
| `401` | Kein oder ungültiges Token |
| `403` | Fehlende Rolle oder Berechtigung |

## `PATCH /api/tasks/{id}` {#patch-api-tasks-id}

Change a task (status, progress, rules, tags, parent)

**Sign-in:** bearer token

| Parameter | In | Type | Required | Description |
|---|---|---|---|---|
| `id` | path | number | yes | – |

**Body** (`application/json`, required): [`UpdateTaskDto`](#schema-updatetaskdto)

| Answer | Description |
|---|---|
| `200` | – |
| `401` | Kein oder ungültiges Token |
| `403` | Fehlende Rolle oder Berechtigung |

## `DELETE /api/tasks/{id}` {#delete-api-tasks-id}

Delete a task without subtasks (creator or delete_tasks)

**Sign-in:** bearer token

| Parameter | In | Type | Required | Description |
|---|---|---|---|---|
| `id` | path | number | yes | – |

| Answer | Description |
|---|---|
| `200` | – |
| `401` | Kein oder ungültiges Token |
| `403` | Fehlende Rolle oder Berechtigung |

## `PATCH /api/tasks/{id}/deadline-unlock` {#patch-api-tasks-id-deadline-unlock}

Set a new deadline and unlock the task

**Sign-in:** bearer token

| Parameter | In | Type | Required | Description |
|---|---|---|---|---|
| `id` | path | number | yes | – |

| Answer | Description |
|---|---|
| `200` | – |
| `401` | Kein oder ungültiges Token |
| `403` | Fehlende Rolle oder Berechtigung |

## `GET /api/tasks/{id}/subtasks` {#get-api-tasks-id-subtasks}

A task's direct subtasks

**Sign-in:** bearer token

| Parameter | In | Type | Required | Description |
|---|---|---|---|---|
| `id` | path | number | yes | – |

| Answer | Description |
|---|---|
| `200` | – |
| `401` | Kein oder ungültiges Token |
| `403` | Fehlende Rolle oder Berechtigung |

## `POST /api/tasks/{id}/subtasks` {#post-api-tasks-id-subtasks}

Create a subtask

**Sign-in:** bearer token

| Parameter | In | Type | Required | Description |
|---|---|---|---|---|
| `id` | path | number | yes | – |

**Body** (`application/json`, required): [`CreateTaskDto`](#schema-createtaskdto)

| Answer | Description |
|---|---|
| `201` | – |
| `401` | Kein oder ungültiges Token |
| `403` | Fehlende Rolle oder Berechtigung |

## `GET /api/tasks/{id}/activity` {#get-api-tasks-id-activity}

A task's activity log

**Sign-in:** bearer token

| Parameter | In | Type | Required | Description |
|---|---|---|---|---|
| `id` | path | number | yes | – |

| Answer | Description |
|---|---|
| `200` | – |
| `401` | Kein oder ungültiges Token |
| `403` | Fehlende Rolle oder Berechtigung |

## `POST /api/tasks/{id}/lock` {#post-api-tasks-id-lock}

Lock a task (creator only)

**Sign-in:** bearer token

| Parameter | In | Type | Required | Description |
|---|---|---|---|---|
| `id` | path | number | yes | – |

| Answer | Description |
|---|---|
| `201` | – |
| `401` | Kein oder ungültiges Token |
| `403` | Fehlende Rolle oder Berechtigung |

## `POST /api/tasks/{id}/unlock` {#post-api-tasks-id-unlock}

Unlock a task (creator only)

**Sign-in:** bearer token

| Parameter | In | Type | Required | Description |
|---|---|---|---|---|
| `id` | path | number | yes | – |

| Answer | Description |
|---|---|
| `201` | – |
| `401` | Kein oder ungültiges Token |
| `403` | Fehlende Rolle oder Berechtigung |

## `GET /api/tasks/{id}/can-edit` {#get-api-tasks-id-can-edit}

Whether the requester may edit the task

**Sign-in:** bearer token

| Parameter | In | Type | Required | Description |
|---|---|---|---|---|
| `id` | path | number | yes | – |

| Answer | Description |
|---|---|
| `200` | – |
| `401` | Kein oder ungültiges Token |
| `403` | Fehlende Rolle oder Berechtigung |

## `GET /api/tasks/{id}/comments` {#get-api-tasks-id-comments}

A task's comments, oldest first

**Sign-in:** bearer token

| Parameter | In | Type | Required | Description |
|---|---|---|---|---|
| `id` | path | number | yes | – |

| Answer | Description |
|---|---|
| `200` | – |
| `401` | Kein oder ungültiges Token |
| `403` | Fehlende Rolle oder Berechtigung |

## `POST /api/tasks/{id}/comments` {#post-api-tasks-id-comments}

Comment on a task (@mentions are mailed)

**Sign-in:** bearer token

| Parameter | In | Type | Required | Description |
|---|---|---|---|---|
| `id` | path | number | yes | – |

**Body** (`application/json`, required): [`CommentDto`](#schema-commentdto)

| Answer | Description |
|---|---|
| `201` | – |
| `401` | Kein oder ungültiges Token |
| `403` | Fehlende Rolle oder Berechtigung |

## `PATCH /api/tasks/{id}/comments/{commentId}` {#patch-api-tasks-id-comments-commentid}

Edit an own comment

**Sign-in:** bearer token

| Parameter | In | Type | Required | Description |
|---|---|---|---|---|
| `id` | path | number | yes | – |
| `commentId` | path | number | yes | – |

**Body** (`application/json`, required): [`CommentDto`](#schema-commentdto)

| Answer | Description |
|---|---|
| `200` | – |
| `401` | Kein oder ungültiges Token |
| `403` | Fehlende Rolle oder Berechtigung |

## `DELETE /api/tasks/{id}/comments/{commentId}` {#delete-api-tasks-id-comments-commentid}

Delete an own comment

**Sign-in:** bearer token

| Parameter | In | Type | Required | Description |
|---|---|---|---|---|
| `id` | path | number | yes | – |
| `commentId` | path | number | yes | – |

| Answer | Description |
|---|---|
| `204` | – |
| `401` | Kein oder ungültiges Token |
| `403` | Fehlende Rolle oder Berechtigung |

## `GET /api/tasks/{id}/grade-remarks` {#get-api-tasks-id-grade-remarks}

A task's grading remarks

**Sign-in:** bearer token

| Parameter | In | Type | Required | Description |
|---|---|---|---|---|
| `id` | path | number | yes | – |

| Answer | Description |
|---|---|
| `200` | – |
| `401` | Kein oder ungültiges Token |
| `403` | Fehlende Rolle oder Berechtigung |

## `POST /api/tasks/{id}/grade-remarks` {#post-api-tasks-id-grade-remarks}

Add a grading remark (staff)

**Sign-in:** bearer token

| Parameter | In | Type | Required | Description |
|---|---|---|---|---|
| `id` | path | number | yes | – |

**Body** (`application/json`, required): [`GradeRemarkDto`](#schema-graderemarkdto)

| Answer | Description |
|---|---|
| `201` | – |
| `401` | Kein oder ungültiges Token |
| `403` | Fehlende Rolle oder Berechtigung |

## `GET /api/tasks/{id}/members` {#get-api-tasks-id-members}

A task's members

**Sign-in:** bearer token

| Parameter | In | Type | Required | Description |
|---|---|---|---|---|
| `id` | path | number | yes | – |

| Answer | Description |
|---|---|
| `200` | – |
| `401` | Kein oder ungültiges Token |
| `403` | Fehlende Rolle oder Berechtigung |

## `POST /api/tasks/{id}/members` {#post-api-tasks-id-members}

Add a task member

**Sign-in:** bearer token

| Parameter | In | Type | Required | Description |
|---|---|---|---|---|
| `id` | path | number | yes | – |

**Body** (`application/json`, required): [`CreateTaskMemberDto`](#schema-createtaskmemberdto)

| Answer | Description |
|---|---|
| `201` | – |
| `401` | Kein oder ungültiges Token |
| `403` | Fehlende Rolle oder Berechtigung |

## `PATCH /api/tasks/{id}/members/{userId}` {#patch-api-tasks-id-members-userid}

Set a task member's rights (flags)

**Sign-in:** bearer token

| Parameter | In | Type | Required | Description |
|---|---|---|---|---|
| `id` | path | number | yes | – |
| `userId` | path | number | yes | – |

**Body** (`application/json`, required): [`SetTaskMemberFlagsDto`](#schema-settaskmemberflagsdto)

| Answer | Description |
|---|---|
| `200` | – |
| `401` | Kein oder ungültiges Token |
| `403` | Fehlende Rolle oder Berechtigung |

## `DELETE /api/tasks/{id}/members/{userId}` {#delete-api-tasks-id-members-userid}

Remove a task member

**Sign-in:** bearer token

| Parameter | In | Type | Required | Description |
|---|---|---|---|---|
| `id` | path | number | yes | – |
| `userId` | path | number | yes | – |

| Answer | Description |
|---|---|
| `204` | – |
| `401` | Kein oder ungültiges Token |
| `403` | Fehlende Rolle oder Berechtigung |

## `GET /api/tasks/{id}/members/check-permission` {#get-api-tasks-id-members-check-permission}

Whether the requester may manage the members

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

### `CreateTaskDto` {#schema-createtaskdto}

| Field | Type | Required | Constraints | Description |
|---|---|---|---|---|
| `title` | string | yes | – | – |
| `description` | string | no | – | – |
| `status` | `TODO` \| `IN_PROGRESS` \| `ON_HOLD` \| `IN_REVIEW` \| `COMPLETED` | no | – | – |
| `progress` | number | no | minimum 0, maximum 100 | – |
| `deadline` | string | yes | – | – |
| `created_by` | number | no | – | – |
| `assigned_to` | number | no | – | – |
| `parent_task_id` | number | no | – | – |
| `priority_id` | number | no | – | – |
| `template_id` | number | no | – | the requester's template the task was created from (T110, M18) |
| `tags` | string[] | no | at most 20 items | tag names (T59, decision Q8e); on update they replace the task's tags |

### `CreateTaskTemplateDto` {#schema-createtasktemplatedto}

| Field | Type | Required | Constraints | Description |
|---|---|---|---|---|
| `name` | string | yes | max length 255 | – |
| `description` | string | no | max length 5000 | – |

### `UpdateTaskTemplateDto` {#schema-updatetasktemplatedto}

| Field | Type | Required | Constraints | Description |
|---|---|---|---|---|
| `name` | string | no | max length 255 | – |
| `description` | string | no | max length 5000 | – |

### `UpdateTaskDto` {#schema-updatetaskdto}

| Field | Type | Required | Constraints | Description |
|---|---|---|---|---|
| `auto_complete` | boolean | no | – | – |
| `is_locked` | boolean | no | – | – |
| `locked_reason` | string | no | – | – |
| `locked_until` | string (date-time) | no | – | – |
| `completion_rule` | [`ConditionNodeDto`](#schema-conditionnodedto) | no | – | – |

### `CommentDto` {#schema-commentdto}

| Field | Type | Required | Constraints | Description |
|---|---|---|---|---|
| `content` | string | yes | max length 5000 | – |

### `GradeRemarkDto` {#schema-graderemarkdto}

| Field | Type | Required | Constraints | Description |
|---|---|---|---|---|
| `text` | string | yes | max length 5000 | – |

### `CreateTaskMemberDto` {#schema-createtaskmemberdto}

| Field | Type | Required | Constraints | Description |
|---|---|---|---|---|
| `user_id` | number | yes | minimum 1 | – |

### `SetTaskMemberFlagsDto` {#schema-settaskmemberflagsdto}

| Field | Type | Required | Constraints | Description |
|---|---|---|---|---|
| `flags` | number | yes | minimum 0, maximum 7 | 4 = READ (see the members), 2 = WRITE (add and remove them), 1 = EXECUTE (change flags) |

### `ConditionNodeDto` {#schema-conditionnodedto}

| Field | Type | Required | Constraints | Description |
|---|---|---|---|---|
| `type` | `leaf` \| `operator` | yes | – | – |
| `task_id` | string | no | – | – |
| `operator` | `AND` \| `OR` \| `XOR` \| `NOT` | no | – | – |
| `operands` | [`ConditionNodeDto`](#schema-conditionnodedto)[] | no | at least 1 items | – |
