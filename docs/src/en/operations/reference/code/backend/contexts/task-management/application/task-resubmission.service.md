---
description: "contexts/task-management/application/task-resubmission.service in EffSync's backend code: its exports and their doc comments."
---

# contexts/task-management/application/task-resubmission.service

## Classes

### TaskResubmissionService

Reopens a task for a new submission after grading (documents-notes,
M19): unlocked, with the new deadline if there is one.

#### Constructors

##### Constructor

```ts
new TaskResubmissionService(tasks): TaskResubmissionService;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `tasks` | [`TaskRepository`](ports/task.repository.md#abstract-taskrepository) |

###### Returns

[`TaskResubmissionService`](#taskresubmissionservice)

#### Methods

##### reopen()

```ts
reopen(task, newDeadline?): Promise<void>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `task` | \{ `deadline`: `Date` \| `null`; `task_id`: `number`; \} |
| `task.deadline` | `Date` \| `null` |
| `task.task_id` | `number` |
| `newDeadline?` | `Date` |

###### Returns

`Promise`\<`void`\>
