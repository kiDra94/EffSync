---
description: "contexts/task-management/application/ports/task-member.repository in EffSync's backend code: its exports and their doc comments."
---

# contexts/task-management/application/ports/task-member.repository

## Classes

### `abstract` TaskMemberRepository

Task members (port); the queries TaskMembersService made before M15.

#### Extended by

- [`PrismaTaskMemberRepository`](../../infrastructure/persistence/prisma-task-member.repository.md#prismataskmemberrepository)

#### Constructors

##### Constructor

```ts
new TaskMemberRepository(): TaskMemberRepository;
```

###### Returns

[`TaskMemberRepository`](#abstract-taskmemberrepository)

#### Methods

##### create()

```ts
abstract create(taskId, userId): Promise<{
}>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `taskId` | `number` |
| `userId` | `number` |

###### Returns

`Promise`\<\{
\}\>

##### delete()

```ts
abstract delete(taskId, userId): Promise<void>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `taskId` | `number` |
| `userId` | `number` |

###### Returns

`Promise`\<`void`\>

##### findChain()

```ts
abstract findChain(taskId): Promise<object[] | null>;
```

What decides the rights on the task (T99, decision I4, M38): the task and
every task above it, the task first, each with its creator, assignee and
member rows; null if there's no such task.

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `taskId` | `number` |

###### Returns

`Promise`\<`object`[] \| `null`\>

##### findMember()

```ts
abstract findMember(taskId, userId): Promise<
  | {
}
| null>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `taskId` | `number` |
| `userId` | `number` |

###### Returns

`Promise`\<
  \| \{
\}
  \| `null`\>

##### findMembership()

```ts
abstract findMembership(taskId): Promise<
  | {
  assigned_to: number | null;
  created_by: number;
}
| null>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `taskId` | `number` |

###### Returns

`Promise`\<
  \| \{
  `assigned_to`: `number` \| `null`;
  `created_by`: `number`;
\}
  \| `null`\>

##### findMembersWithUsers()

```ts
abstract findMembersWithUsers(taskId): Promise<(object & object)[]>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `taskId` | `number` |

###### Returns

`Promise`\<(`object` & `object`)[]\>

##### findTask()

```ts
abstract findTask(taskId): Promise<
  | {
}
| null>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `taskId` | `number` |

###### Returns

`Promise`\<
  \| \{
\}
  \| `null`\>

##### findTaskWithPeople()

```ts
abstract findTaskWithPeople(taskId): Promise<object & object | null>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `taskId` | `number` |

###### Returns

`Promise`\<`object` & `object` \| `null`\>

##### setFlags()

```ts
abstract setFlags(
   taskId, 
   userId, 
   flags
): Promise<{
}>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `taskId` | `number` |
| `userId` | `number` |
| `flags` | `number` |

###### Returns

`Promise`\<\{
\}\>

##### userExists()

```ts
abstract userExists(userId): Promise<boolean>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `userId` | `number` |

###### Returns

`Promise`\<`boolean`\>

## Type Aliases

### MemberUser

```ts
type MemberUser = Prisma.usersGetPayload<typeof memberUser>;
```

A member as the task panel shows them: name, e-mail, username and avatar
version.
