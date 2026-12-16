---
description: "contexts/task-management/application/task-visibility.service in EffSync's backend code: its exports and their doc comments."
---

# contexts/task-management/application/task-visibility.service

## Classes

### TaskVisibilityService

Who sees which task (decision B3, M17; decision I5, M38): Admin and
Superuser see all tasks; anyone else, teachers included, the tasks they
created, are assigned to or are a member of, plus all of their subtasks, so
a student's private tasks stay private. TaskVisibilityGuard applies it to
every /tasks/:id… route; outside the set a task doesn't exist (404).

#### Constructors

##### Constructor

```ts
new TaskVisibilityService(tasks, permissions): TaskVisibilityService;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `tasks` | [`TaskRepository`](ports/task.repository.md#abstract-taskrepository) |
| `permissions` | [`PermissionsService`](../../identity-access/application/permissions.service.md#permissionsservice) |

###### Returns

[`TaskVisibilityService`](#taskvisibilityservice)

#### Methods

##### isVisible()

```ts
isVisible(taskId, userId): Promise<boolean>;
```

Whether the user sees this one task.

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `taskId` | `number` |
| `userId` | `number` |

###### Returns

`Promise`\<`boolean`\>

##### scopeFor()

```ts
scopeFor(userId): Promise<TaskScope>;
```

The tasks GET /tasks and the dashboard read: all for Admin and Superuser
(and without a user, as before), else the user's visible set, which the
queries resolve inside the database (M37).

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `userId` | `number` \| `undefined` |

###### Returns

`Promise`\<[`TaskScope`](../../../shared/application/task-scope.md#taskscope)\>
