---
description: "contexts/task-management/presentation/dto/update-task.dto in EffSync's backend code: its exports and their doc comments."
---

# contexts/task-management/presentation/dto/update-task.dto

## Classes

### UpdateTaskDto

Body of PATCH /api/tasks/\{id\}: the fields to change, and the completion rule.

#### Extends

- `Partial`\<[`CreateTaskDto`](create-task.dto.md#createtaskdto)\>

#### Constructors

##### Constructor

```ts
new UpdateTaskDto(): UpdateTaskDto;
```

###### Returns

[`UpdateTaskDto`](#updatetaskdto)

###### Inherited from

`PartialType(CreateTaskDto).constructor`

##### Constructor

```ts
new UpdateTaskDto(...args): UpdateTaskDto;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| ...`args` | `any`[] |

###### Returns

[`UpdateTaskDto`](#updatetaskdto)

###### Inherited from

`PartialType(CreateTaskDto).constructor`

#### Properties

| Property | Type | Description | Inherited from |
| ------ | ------ | ------ | ------ |
| <a id="property-assigned-to"></a> `assigned_to?` | `number` | The user the task is assigned to; becomes a member of the task. | [`CreateTaskDto`](create-task.dto.md#createtaskdto).[`assigned_to`](create-task.dto.md#property-assigned-to) |
| <a id="property-auto-complete"></a> `auto_complete?` | `boolean` | The task completes itself once its completion rule holds. | - |
| <a id="property-completion-rule"></a> `completion_rule?` | [`ConditionNodeDto`](condition-node.dto.md#conditionnodedto) | The rule of subtasks that completes this task when auto_complete is on. | - |
| <a id="property-created-by"></a> `created_by?` | `number` | Ignored: the creator is always the requester. | [`CreateTaskDto`](create-task.dto.md#createtaskdto).[`created_by`](create-task.dto.md#property-created-by) |
| <a id="property-deadline"></a> `deadline?` | `string` | The deadline as an ISO 8601 date or time. | [`CreateTaskDto`](create-task.dto.md#createtaskdto).[`deadline`](create-task.dto.md#property-deadline) |
| <a id="property-description"></a> `description?` | `string` | What is to be done, as plain text. | [`CreateTaskDto`](create-task.dto.md#createtaskdto).[`description`](create-task.dto.md#property-description) |
| <a id="property-is-locked"></a> `is_locked?` | `boolean` | Ignored: POST /api/tasks/\{id\}/lock and /unlock change the lock. | - |
| <a id="property-locked-reason"></a> `locked_reason?` | `string` | Ignored, like is_locked. | - |
| <a id="property-locked-until"></a> `locked_until?` | `Date` | Ignored, like is_locked. | - |
| <a id="property-parent-task-id"></a> `parent_task_id?` | `number` | The parent task, for a subtask; the requester must be in its project. | [`CreateTaskDto`](create-task.dto.md#createtaskdto).[`parent_task_id`](create-task.dto.md#property-parent-task-id) |
| <a id="property-priority-id"></a> `priority_id?` | `number` | The priority, by its id. | [`CreateTaskDto`](create-task.dto.md#createtaskdto).[`priority_id`](create-task.dto.md#property-priority-id) |
| <a id="property-progress"></a> `progress?` | `number` | Progress in percent, 0–100. | [`CreateTaskDto`](create-task.dto.md#createtaskdto).[`progress`](create-task.dto.md#property-progress) |
| <a id="property-status"></a> `status?` | `task_status` | The column on the board; COMPLETED needs progress 100. | [`CreateTaskDto`](create-task.dto.md#createtaskdto).[`status`](create-task.dto.md#property-status) |
| <a id="property-tags"></a> `tags?` | `string`[] | Tag names, at most 20 of up to 50 characters (T59, decision Q8e); on update they replace the task's tags. | [`CreateTaskDto`](create-task.dto.md#createtaskdto).[`tags`](create-task.dto.md#property-tags) |
| <a id="property-template-id"></a> `template_id?` | `number` | The requester's own template the task was created from (T110, M18). | [`CreateTaskDto`](create-task.dto.md#createtaskdto).[`template_id`](create-task.dto.md#property-template-id) |
| <a id="property-title"></a> `title?` | `string` | The task's title. | [`CreateTaskDto`](create-task.dto.md#createtaskdto).[`title`](create-task.dto.md#property-title) |
