---
description: "contexts/task-management/infrastructure/persistence/prisma-task-member.repository in EffSync's backend code: its exports and their doc comments."
---

# contexts/task-management/infrastructure/persistence/prisma-task-member.repository

## Classes

### PrismaTaskMemberRepository

Task members on Prisma: the queries TaskMembersService made before M15.

#### Extends

- [`TaskMemberRepository`](../../application/ports/task-member.repository.md#abstract-taskmemberrepository)

#### Constructors

##### Constructor

```ts
new PrismaTaskMemberRepository(unitOfWork): PrismaTaskMemberRepository;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `unitOfWork` | [`PrismaUnitOfWork`](../../../../shared/infrastructure/prisma/prisma-unit-of-work.md#prismaunitofwork) |

###### Returns

[`PrismaTaskMemberRepository`](#prismataskmemberrepository)

###### Overrides

[`TaskMemberRepository`](../../application/ports/task-member.repository.md#abstract-taskmemberrepository).[`constructor`](../../application/ports/task-member.repository.md#constructor)

#### Methods

##### create()

```ts
create(taskId, userId): Prisma__task_membersClient<{
}, never, DefaultArgs, PrismaClientOptions>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `taskId` | `number` |
| `userId` | `number` |

###### Returns

`Prisma__task_membersClient`\<\{
\}, `never`, `DefaultArgs`, `PrismaClientOptions`\>

###### Overrides

[`TaskMemberRepository`](../../application/ports/task-member.repository.md#abstract-taskmemberrepository).[`create`](../../application/ports/task-member.repository.md#create)

##### delete()

```ts
delete(taskId, userId): Promise<void>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `taskId` | `number` |
| `userId` | `number` |

###### Returns

`Promise`\<`void`\>

###### Overrides

[`TaskMemberRepository`](../../application/ports/task-member.repository.md#abstract-taskmemberrepository).[`delete`](../../application/ports/task-member.repository.md#delete)

##### findChain()

```ts
findChain(taskId): Promise<object[] | null>;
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

###### Overrides

[`TaskMemberRepository`](../../application/ports/task-member.repository.md#abstract-taskmemberrepository).[`findChain`](../../application/ports/task-member.repository.md#findchain)

##### findMember()

```ts
findMember(taskId, userId): Prisma__task_membersClient<
  | {
}
| null, null, DefaultArgs, PrismaClientOptions>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `taskId` | `number` |
| `userId` | `number` |

###### Returns

`Prisma__task_membersClient`\<
  \| \{
\}
  \| `null`, `null`, `DefaultArgs`, `PrismaClientOptions`\>

###### Overrides

[`TaskMemberRepository`](../../application/ports/task-member.repository.md#abstract-taskmemberrepository).[`findMember`](../../application/ports/task-member.repository.md#findmember)

##### findMembership()

```ts
findMembership(taskId): Prisma__tasksClient<
  | {
  assigned_to: number | null;
  created_by: number;
}
| null, null, DefaultArgs, PrismaClientOptions>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `taskId` | `number` |

###### Returns

`Prisma__tasksClient`\<
  \| \{
  `assigned_to`: `number` \| `null`;
  `created_by`: `number`;
\}
  \| `null`, `null`, `DefaultArgs`, `PrismaClientOptions`\>

###### Overrides

[`TaskMemberRepository`](../../application/ports/task-member.repository.md#abstract-taskmemberrepository).[`findMembership`](../../application/ports/task-member.repository.md#findmembership)

##### findMembersWithUsers()

```ts
findMembersWithUsers(taskId): PrismaPromise<(object & object)[]>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `taskId` | `number` |

###### Returns

`PrismaPromise`\<(`object` & `object`)[]\>

###### Overrides

[`TaskMemberRepository`](../../application/ports/task-member.repository.md#abstract-taskmemberrepository).[`findMembersWithUsers`](../../application/ports/task-member.repository.md#findmemberswithusers)

##### findTask()

```ts
findTask(taskId): Prisma__tasksClient<
  | {
}
| null, null, DefaultArgs, PrismaClientOptions>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `taskId` | `number` |

###### Returns

`Prisma__tasksClient`\<
  \| \{
\}
  \| `null`, `null`, `DefaultArgs`, `PrismaClientOptions`\>

###### Overrides

[`TaskMemberRepository`](../../application/ports/task-member.repository.md#abstract-taskmemberrepository).[`findTask`](../../application/ports/task-member.repository.md#findtask)

##### findTaskWithPeople()

```ts
findTaskWithPeople(taskId): Prisma__tasksClient<object & object | null, null, DefaultArgs, PrismaClientOptions>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `taskId` | `number` |

###### Returns

`Prisma__tasksClient`\<`object` & `object` \| `null`, `null`, `DefaultArgs`, `PrismaClientOptions`\>

###### Overrides

[`TaskMemberRepository`](../../application/ports/task-member.repository.md#abstract-taskmemberrepository).[`findTaskWithPeople`](../../application/ports/task-member.repository.md#findtaskwithpeople)

##### setFlags()

```ts
setFlags(
   taskId, 
   userId, 
   flags
): Prisma__task_membersClient<{
}, never, DefaultArgs, PrismaClientOptions>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `taskId` | `number` |
| `userId` | `number` |
| `flags` | `number` |

###### Returns

`Prisma__task_membersClient`\<\{
\}, `never`, `DefaultArgs`, `PrismaClientOptions`\>

###### Overrides

[`TaskMemberRepository`](../../application/ports/task-member.repository.md#abstract-taskmemberrepository).[`setFlags`](../../application/ports/task-member.repository.md#setflags)

##### userExists()

```ts
userExists(userId): Promise<boolean>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `userId` | `number` |

###### Returns

`Promise`\<`boolean`\>

###### Overrides

[`TaskMemberRepository`](../../application/ports/task-member.repository.md#abstract-taskmemberrepository).[`userExists`](../../application/ports/task-member.repository.md#userexists)
