---
description: "contexts/task-management/application/task-locking.service in EffSync's backend code: its exports and their doc comments."
---

# contexts/task-management/application/task-locking.service

## Classes

### TaskLockingService

Locking a task (feature #27): overdue, by hand, and unlocking with a new deadline.

#### Constructors

##### Constructor

```ts
new TaskLockingService(
   tasks, 
   taskService, 
   activityLog, 
   realtime, 
   permissionsService, 
   unitOfWork, 
   members
): TaskLockingService;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `tasks` | [`TaskRepository`](ports/task.repository.md#abstract-taskrepository) |
| `taskService` | [`TaskService`](task.service.md#taskservice) |
| `activityLog` | [`TaskActivityLogService`](activity-log.service.md#taskactivitylogservice) |
| `realtime` | [`TaskRealtime`](ports/task-realtime.md#abstract-taskrealtime) |
| `permissionsService` | [`PermissionsService`](../../identity-access/application/permissions.service.md#permissionsservice) |
| `unitOfWork` | [`UnitOfWork`](../../../shared/application/unit-of-work.md#abstract-unitofwork) |
| `members` | [`TaskMembersService`](task-members.service.md#taskmembersservice) |

###### Returns

[`TaskLockingService`](#tasklockingservice)

#### Methods

##### canEditTask()

```ts
canEditTask(taskId, userId): Promise<boolean>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `taskId` | `number` |
| `userId` | `number` |

###### Returns

`Promise`\<`boolean`\>

##### lockOverdueTask()

```ts
lockOverdueTask(taskId, reason?): Promise<void>;
```

Locks a task automatically when it is overdue.

###### Parameters

| Parameter | Type | Default value |
| ------ | ------ | ------ |
| `taskId` | `number` | `undefined` |
| `reason?` | `string` | `"OVERDUE"` |

###### Returns

`Promise`\<`void`\>

##### lockTask()

```ts
lockTask(
   taskId, 
   reason?, 
   userId
): Promise<void>;
```

Locks a task by hand (creator only).

###### Parameters

| Parameter | Type | Default value |
| ------ | ------ | ------ |
| `taskId` | `number` | `undefined` |
| `reason?` | `string` | `"MANUAL"` |
| `userId` | `number` | `undefined` |

###### Returns

`Promise`\<`void`\>

##### unlockTask()

```ts
unlockTask(taskId, userId): Promise<void>;
```

Unlocks a task (creator only).

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `taskId` | `number` |
| `userId` | `number` |

###### Returns

`Promise`\<`void`\>

##### updateDeadlineAndUnlockIfNeeded()

```ts
updateDeadlineAndUnlockIfNeeded(
   taskId, 
   newDeadline, 
   userId
): Promise<object & object>;
```

Sets a new deadline and unlocks the task, e.g. after grading. Staff or
the task's creator (TaskForm offers unlocking to creators).

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `taskId` | `number` |
| `newDeadline` | `Date` |
| `userId` | `number` |

###### Returns

`Promise`\<`object` & `object`\>
