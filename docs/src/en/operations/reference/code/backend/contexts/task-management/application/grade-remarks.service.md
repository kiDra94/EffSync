---
description: "contexts/task-management/application/grade-remarks.service in EffSync's backend code: its exports and their doc comments."
---

# contexts/task-management/application/grade-remarks.service

## Classes

### GradeRemarksService

Teachers' grading remarks on a task (decision Q16: `task_grade`). The grade
and the per-submission feedback stay on `documents`.

#### Constructors

##### Constructor

```ts
new GradeRemarksService(
   remarks, 
   tasks, 
   members, 
   permissions
): GradeRemarksService;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `remarks` | [`GradeRemarkRepository`](ports/grade-remark.repository.md#abstract-graderemarkrepository) |
| `tasks` | [`TaskRepository`](ports/task.repository.md#abstract-taskrepository) |
| `members` | [`TaskMembersService`](task-members.service.md#taskmembersservice) |
| `permissions` | [`PermissionsService`](../../identity-access/application/permissions.service.md#permissionsservice) |

###### Returns

[`GradeRemarksService`](#graderemarksservice)

#### Methods

##### create()

```ts
create(
   taskId, 
   userId, 
   text
): Promise<object & object>;
```

Staff write remarks: the same teacher check as grading a document.

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `taskId` | `number` |
| `userId` | `number` |
| `text` | `string` |

###### Returns

`Promise`\<`object` & `object`\>

##### findForTask()

```ts
findForTask(taskId, userId): Promise<(object & object)[]>;
```

Task members and staff read them.

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `taskId` | `number` |
| `userId` | `number` |

###### Returns

`Promise`\<(`object` & `object`)[]\>
