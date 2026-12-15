---
description: "contexts/task-management/application/task-members.service in EffSync's backend code: its exports and their doc comments."
---

# contexts/task-management/application/task-members.service

## Classes

### TaskMembersService

Task members (T44) and their rights on the task (T99, decision I4, M38):
READ lists the members, WRITE adds and removes them, EXECUTE changes their
flags.

#### Constructors

##### Constructor

```ts
new TaskMembersService(
   members, 
   notifications, 
   permissions
): TaskMembersService;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `members` | [`TaskMemberRepository`](ports/task-member.repository.md#abstract-taskmemberrepository) |
| `notifications` | [`TaskNotificationsService`](task-notifications.service.md#tasknotificationsservice) |
| `permissions` | [`PermissionsService`](../../identity-access/application/permissions.service.md#permissionsservice) |

###### Returns

[`TaskMembersService`](#taskmembersservice)

#### Methods

##### addMember()

```ts
addMember(
   taskId, 
   userId, 
   requesterId
): Promise<{
}>;
```

Adds a user to a task with READ: the requester has WRITE on the task, the
target user exists, and isn't a member yet.

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `taskId` | `number` |
| `userId` | `number` |
| `requesterId` | `number` |

###### Returns

`Promise`\<\{
\}\>

##### checkPermission()

```ts
checkPermission(
   userId, 
   taskId, 
   requiredFlags
): Promise<boolean>;
```

Whether the user has all the flags on the task (T99, decision I4): from
the creator, a privileged role, the assignee or the member rows of the
task and the tasks above it. Direct grants don't count here.

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `userId` | `number` |
| `taskId` | `number` |
| `requiredFlags` | `number` |

###### Returns

`Promise`\<`boolean`\>

##### computeFlags()

```ts
computeFlags(perms): number;
```

The bitwise flags from rwx, e.g. read and write → 6.

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `perms` | \{ `execute?`: `boolean`; `read?`: `boolean`; `write?`: `boolean`; \} |
| `perms.execute?` | `boolean` |
| `perms.read?` | `boolean` |
| `perms.write?` | `boolean` |

###### Returns

`number`

##### editAccess()

```ts
editAccess(userId, taskId): Promise<TaskEditAccess>;
```

How far the user may change the task's fields (#174 SR5, decision S1);
`none` without the task. The role is asked only below `full`.

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `userId` | `number` |
| `taskId` | `number` |

###### Returns

`Promise`\<[`TaskEditAccess`](../domain/task-member-rights.md#taskeditaccess)\>

##### extractPermissions()

```ts
extractPermissions(flags): object;
```

rwx from the bitwise flags, e.g. 7 → read, write and execute.

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `flags` | `number` |

###### Returns

`object`

| Name | Type |
| ------ | ------ |
| `execute` | `boolean` |
| `read` | `boolean` |
| `write` | `boolean` |

##### findByTask()

```ts
findByTask(taskId): Promise<object[]>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `taskId` | `number` |

###### Returns

`Promise`\<`object`[]\>

##### findMembersFor()

```ts
findMembersFor(taskId, requesterId): Promise<TaskMemberView[]>;
```

The members with their flags, for a requester with READ on the task.

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `taskId` | `number` |
| `requesterId` | `number` |

###### Returns

`Promise`\<`TaskMemberView`[]\>

##### isMember()

```ts
isMember(taskId, userId): Promise<boolean>;
```

Creator and assignee are implicit members.

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `taskId` | `number` |
| `userId` | `number` |

###### Returns

`Promise`\<`boolean`\>

##### permissionFlags()

```ts
permissionFlags(userId, taskId): Promise<{
  has_execute: boolean;
  has_read: boolean;
  has_write: boolean;
  permission_flags: number;
}>;
```

The requester's rwx on the task; 404 without the task.

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `userId` | `number` |
| `taskId` | `number` |

###### Returns

`Promise`\<\{
  `has_execute`: `boolean`;
  `has_read`: `boolean`;
  `has_write`: `boolean`;
  `permission_flags`: `number`;
\}\>

##### removeMember()

```ts
removeMember(
   taskId, 
   userId, 
   requesterId
): Promise<void>;
```

Removes a user from a task: the requester has WRITE on the task, and
EXECUTE to remove someone who holds it; the creator and the assignee
(implicit members) can't be removed.

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `taskId` | `number` |
| `userId` | `number` |
| `requesterId` | `number` |

###### Returns

`Promise`\<`void`\>

##### setMemberFlags()

```ts
setMemberFlags(
   taskId, 
   userId, 
   flags, 
   requesterId
): Promise<{
}>;
```

Sets an explicit member's flags (decision I4): the requester has EXECUTE
on the task. The creator's rights come from the task and can't be set,
and nobody sets their own.

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `taskId` | `number` |
| `userId` | `number` |
| `flags` | `number` |
| `requesterId` | `number` |

###### Returns

`Promise`\<\{
\}\>
