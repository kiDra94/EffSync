---
description: "contexts/task-management/presentation/dto/create-task.dto in EffSync's backend code: its exports and their doc comments."
---

# contexts/task-management/presentation/dto/create-task.dto

## Classes

### CreateTaskDto

Body of POST /api/tasks and of POST /api/tasks/\{id\}/subtasks.

#### Constructors

##### Constructor

```ts
new CreateTaskDto(): CreateTaskDto;
```

###### Returns

[`CreateTaskDto`](#createtaskdto)

#### Properties

| Property | Type | Description |
| ------ | ------ | ------ |
| <a id="property-assigned-to"></a> `assigned_to?` | `number` | The user the task is assigned to; becomes a member of the task. |
| <a id="property-created-by"></a> `created_by?` | `number` | Ignored: the creator is always the requester. |
| <a id="property-deadline"></a> `deadline` | `string` | The deadline as an ISO 8601 date or time. |
| <a id="property-description"></a> `description?` | `string` | What is to be done, as plain text. |
| <a id="property-parent-task-id"></a> `parent_task_id?` | `number` | The parent task, for a subtask; the requester must be in its project. |
| <a id="property-priority-id"></a> `priority_id?` | `number` | The priority, by its id. |
| <a id="property-progress"></a> `progress?` | `number` | Progress in percent, 0–100. |
| <a id="property-status"></a> `status?` | `task_status` | The column on the board; COMPLETED needs progress 100. |
| <a id="property-tags"></a> `tags?` | `string`[] | Tag names, at most 20 of up to 50 characters (T59, decision Q8e); on update they replace the task's tags. |
| <a id="property-template-id"></a> `template_id?` | `number` | The requester's own template the task was created from (T110, M18). |
| <a id="property-title"></a> `title` | `string` | The task's title. |
