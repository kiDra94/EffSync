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
| `status` | query | `TODO` \| `IN_PROGRESS` \| `IN_REVIEW` \| `ON_HOLD` \| `COMPLETED` | no | Only tasks in this column. |
| `priority_id` | query | number | no | Only tasks with this priority. |
| `assigned_to` | query | number | no | Only tasks assigned to this user. |
| `created_by` | query | number | no | Only tasks this user created. |
| `parent_task_id` | query | number | no | 0 for root tasks, ID for specific parent |
| `search` | query | string | no | Part of the title or the description; % and _ are plain characters. |
| `sortBy` | query | `task_id` \| `title` \| `status` \| `progress` \| `deadline` \| `priority_id` \| `assigned_to` \| `created_by` \| `parent_task_id` \| `created_at` \| `updated_at` | no | The column to sort by. |
| `sortOrder` | query | `asc` \| `desc` | no | Ascending or descending. |
| `page` | query | number | no | The page, from 1. |
| `limit` | query | number | no | Tasks per page, at most 100. |
| `includeRelations` | query | boolean | no | Also returns the creator, the assignee, the priority, the parent, the members, the tags and the comment and file counts. |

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
| `page` | query | number | no | The page, from 1. |
| `limit` | query | number | no | Entries per page, at most 100. |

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
| `templateId` | path | number | yes | the template's id |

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
| `templateId` | path | number | yes | the template's id |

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
| `templateId` | path | number | yes | the template's id |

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
| `id` | path | number | yes | the task's id |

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
| `id` | path | number | yes | the task's id |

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
| `id` | path | number | yes | the task's id |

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
| `id` | path | number | yes | the task's id |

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
| `id` | path | number | yes | the task's id |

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
| `id` | path | number | yes | the task's id |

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
| `id` | path | number | yes | the task's id |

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
| `id` | path | number | yes | the task's id |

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
| `id` | path | number | yes | the task's id |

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
| `id` | path | number | yes | the task's id |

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
| `id` | path | number | yes | the task's id |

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
| `id` | path | number | yes | the task's id |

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
| `id` | path | number | yes | the task's id |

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
| `id` | path | number | yes | the task's id |
| `commentId` | path | number | yes | the comment's id |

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
| `id` | path | number | yes | the task's id |
| `commentId` | path | number | yes | the comment's id |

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
| `id` | path | number | yes | the task's id |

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
| `id` | path | number | yes | the task's id |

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
| `id` | path | number | yes | the task's id |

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
| `id` | path | number | yes | the task's id |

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
| `id` | path | number | yes | the task's id |
| `userId` | path | number | yes | the user's id |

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
| `id` | path | number | yes | the task's id |
| `userId` | path | number | yes | the user's id |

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
| `id` | path | number | yes | the task's id |

| Answer | Description |
|---|---|
| `200` | – |
| `401` | Kein oder ungültiges Token |
| `403` | Fehlende Rolle oder Berechtigung |

## Schemas

### `CreateTaskDto` {#schema-createtaskdto}

| Field | Type | Required | Constraints | Description |
|---|---|---|---|---|
| `title` | string | yes | – | The task's title. |
| `description` | string | no | – | What is to be done, as plain text. |
| `status` | `TODO` \| `IN_PROGRESS` \| `ON_HOLD` \| `IN_REVIEW` \| `COMPLETED` | no | – | The column on the board; COMPLETED needs progress 100. |
| `progress` | number | no | minimum 0, maximum 100 | Progress in percent, 0–100. |
| `deadline` | string | yes | – | The deadline as an ISO 8601 date or time. |
| `created_by` | number | no | – | Ignored: the creator is always the requester. |
| `assigned_to` | number | no | – | The user the task is assigned to; becomes a member of the task. |
| `parent_task_id` | number | no | – | The parent task, for a subtask; the requester must be in its project. |
| `priority_id` | number | no | – | The priority, by its id. |
| `template_id` | number | no | – | The requester's own template the task was created from (T110, M18). |
| `tags` | string[] | no | at most 20 items | Tag names, at most 20 of up to 50 characters (T59, decision Q8e); on update they replace the task's tags. |

### `CreateTaskTemplateDto` {#schema-createtasktemplatedto}

| Field | Type | Required | Constraints | Description |
|---|---|---|---|---|
| `name` | string | yes | max length 255 | The template's name; a task created from it gets it as its title. |
| `description` | string | no | max length 5000 | The text a task created from it gets as its description. |

### `UpdateTaskTemplateDto` {#schema-updatetasktemplatedto}

| Field | Type | Required | Constraints | Description |
|---|---|---|---|---|
| `name` | string | no | max length 255 | The template's name; a task created from it gets it as its title. |
| `description` | string | no | max length 5000 | The text a task created from it gets as its description. |

### `UpdateTaskDto` {#schema-updatetaskdto}

| Field | Type | Required | Constraints | Description |
|---|---|---|---|---|
| `auto_complete` | boolean | no | – | The task completes itself once its completion rule holds. |
| `is_locked` | boolean | no | – | Ignored: POST /api/tasks/&#123;id&#125;/lock and /unlock change the lock. |
| `locked_reason` | string | no | – | Ignored, like is_locked. |
| `locked_until` | string (date-time) | no | – | Ignored, like is_locked. |
| `completion_rule` | [`ConditionNodeDto`](#schema-conditionnodedto) | no | – | The rule of subtasks that completes this task when auto_complete is on. |

### `CommentDto` {#schema-commentdto}

| Field | Type | Required | Constraints | Description |
|---|---|---|---|---|
| `content` | string | yes | max length 5000 | The comment's text; `@username` mentions a member. |

### `GradeRemarkDto` {#schema-graderemarkdto}

| Field | Type | Required | Constraints | Description |
|---|---|---|---|---|
| `text` | string | yes | max length 5000 | The remark on the grade. |

### `CreateTaskMemberDto` {#schema-createtaskmemberdto}

| Field | Type | Required | Constraints | Description |
|---|---|---|---|---|
| `user_id` | number | yes | minimum 1 | The user who becomes a member of the task. |

### `SetTaskMemberFlagsDto` {#schema-settaskmemberflagsdto}

| Field | Type | Required | Constraints | Description |
|---|---|---|---|---|
| `flags` | number | yes | minimum 0, maximum 7 | 4 = READ (see the members), 2 = WRITE (add and remove them), 1 = EXECUTE (change flags) |

### `ConditionNodeDto` {#schema-conditionnodedto}

| Field | Type | Required | Constraints | Description |
|---|---|---|---|---|
| `type` | `leaf` \| `operator` | yes | – | A leaf names one task, an operator combines other nodes. |
| `task_id` | string | no | – | For a leaf: the id of the subtask whose completion counts, as a string. |
| `operator` | `AND` \| `OR` \| `XOR` \| `NOT` | no | – | For an operator: how its operands combine. |
| `operands` | [`ConditionNodeDto`](#schema-conditionnodedto)[] | no | at least 1 items | For an operator: the nodes it combines; NOT takes one, the others at least two. |
