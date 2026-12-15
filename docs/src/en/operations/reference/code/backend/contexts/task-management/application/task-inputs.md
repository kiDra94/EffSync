---
description: "contexts/task-management/application/task-inputs in EffSync's backend code: its exports and their doc comments."
---

# contexts/task-management/application/task-inputs

## Interfaces

### CreateTaskInput

What a create use case needs (CreateTaskDto satisfies it).

#### Properties

| Property | Type | Description |
| ------ | ------ | ------ |
| <a id="property-assigned-to"></a> `assigned_to?` | `number` | - |
| <a id="property-created-by"></a> `created_by?` | `number` | ignored: the creator is always the requester |
| <a id="property-deadline"></a> `deadline` | `string` | - |
| <a id="property-description"></a> `description?` | `string` | - |
| <a id="property-parent-task-id"></a> `parent_task_id?` | `number` | - |
| <a id="property-priority-id"></a> `priority_id?` | `number` | - |
| <a id="property-progress"></a> `progress?` | `number` | - |
| <a id="property-status"></a> `status?` | `TaskStatus` | - |
| <a id="property-tags"></a> `tags?` | `string`[] | tag names (T59); on update they replace the task's tags |
| <a id="property-template-id"></a> `template_id?` | `number` | the requester's own template the task is created from (T110) |
| <a id="property-title"></a> `title` | `string` | - |

***

### TaskQuery

GET /tasks (QueryTasksDto satisfies it).

#### Extends

- [`TaskListFilter`](ports/task-records.md#tasklistfilter)

#### Properties

| Property | Type | Inherited from |
| ------ | ------ | ------ |
| <a id="property-assigned-to-1"></a> `assigned_to?` | `number` | [`TaskListFilter`](ports/task-records.md#tasklistfilter).[`assigned_to`](ports/task-records.md#property-assigned-to) |
| <a id="property-created-by-1"></a> `created_by?` | `number` | [`TaskListFilter`](ports/task-records.md#tasklistfilter).[`created_by`](ports/task-records.md#property-created-by) |
| <a id="property-includerelations"></a> `includeRelations?` | `boolean` | - |
| <a id="property-limit"></a> `limit?` | `number` | - |
| <a id="property-page"></a> `page?` | `number` | - |
| <a id="property-parent-task-id-1"></a> `parent_task_id?` | `number` | [`TaskListFilter`](ports/task-records.md#tasklistfilter).[`parent_task_id`](ports/task-records.md#property-parent-task-id) |
| <a id="property-priority-id-1"></a> `priority_id?` | `number` | [`TaskListFilter`](ports/task-records.md#tasklistfilter).[`priority_id`](ports/task-records.md#property-priority-id) |
| <a id="property-search"></a> `search?` | `string` | [`TaskListFilter`](ports/task-records.md#tasklistfilter).[`search`](ports/task-records.md#property-search) |
| <a id="property-sortby"></a> `sortBy?` | \| `"created_at"` \| `"updated_at"` \| `"task_id"` \| `"created_by"` \| `"parent_task_id"` \| `"title"` \| `"status"` \| `"progress"` \| `"deadline"` \| `"assigned_to"` \| `"priority_id"` | - |
| <a id="property-sortorder"></a> `sortOrder?` | `"asc"` \| `"desc"` | - |
| <a id="property-status-1"></a> `status?` | `task_status` \| `null` | [`TaskListFilter`](ports/task-records.md#tasklistfilter).[`status`](ports/task-records.md#property-status) |

***

### UpdateTaskInput

What an update use case accepts (UpdateTaskDto satisfies it).

#### Extends

- `Partial`\<[`CreateTaskInput`](#createtaskinput)\>

#### Properties

| Property | Type | Description | Inherited from |
| ------ | ------ | ------ | ------ |
| <a id="property-assigned-to-2"></a> `assigned_to?` | `number` | - | [`CreateTaskInput`](#createtaskinput).[`assigned_to`](#property-assigned-to) |
| <a id="property-auto-complete"></a> `auto_complete?` | `boolean` | - | - |
| <a id="property-completion-rule"></a> `completion_rule?` | \| [`ConditionNode`](../domain/completion-rule.md#conditionnode) \| \{ `type`: `string`; \} | - | - |
| <a id="property-created-by-2"></a> `created_by?` | `number` | ignored: the creator is always the requester | [`CreateTaskInput`](#createtaskinput).[`created_by`](#property-created-by) |
| <a id="property-deadline-1"></a> `deadline?` | `string` | - | [`CreateTaskInput`](#createtaskinput).[`deadline`](#property-deadline) |
| <a id="property-description-1"></a> `description?` | `string` | - | [`CreateTaskInput`](#createtaskinput).[`description`](#property-description) |
| <a id="property-is-locked"></a> `is_locked?` | `boolean` | ignored here: only the lock/unlock use cases change the lock | - |
| <a id="property-locked-reason"></a> `locked_reason?` | `string` | - | - |
| <a id="property-locked-until"></a> `locked_until?` | `Date` | - | - |
| <a id="property-parent-task-id-2"></a> `parent_task_id?` | `number` | - | [`CreateTaskInput`](#createtaskinput).[`parent_task_id`](#property-parent-task-id) |
| <a id="property-priority-id-2"></a> `priority_id?` | `number` | - | [`CreateTaskInput`](#createtaskinput).[`priority_id`](#property-priority-id) |
| <a id="property-progress-1"></a> `progress?` | `number` | - | [`CreateTaskInput`](#createtaskinput).[`progress`](#property-progress) |
| <a id="property-status-2"></a> `status?` | `TaskStatus` | - | [`CreateTaskInput`](#createtaskinput).[`status`](#property-status) |
| <a id="property-tags-1"></a> `tags?` | `string`[] | tag names (T59); on update they replace the task's tags | [`CreateTaskInput`](#createtaskinput).[`tags`](#property-tags) |
| <a id="property-template-id-1"></a> `template_id?` | `number` | the requester's own template the task is created from (T110) | [`CreateTaskInput`](#createtaskinput).[`template_id`](#property-template-id) |
| <a id="property-title-1"></a> `title?` | `string` | - | [`CreateTaskInput`](#createtaskinput).[`title`](#property-title) |
