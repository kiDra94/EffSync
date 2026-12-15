---
description: "contexts/task-management/infrastructure/persistence/prisma-activity-log.repository in EffSync's backend code: its exports and their doc comments."
---

# contexts/task-management/infrastructure/persistence/prisma-activity-log.repository

## Classes

### PrismaActivityLogRepository

The activity log on Prisma; writes join the use case's unit of work (T32).

#### Extends

- [`ActivityLogRepository`](../../application/ports/activity-log.repository.md#abstract-activitylogrepository)

#### Constructors

##### Constructor

```ts
new PrismaActivityLogRepository(unitOfWork): PrismaActivityLogRepository;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `unitOfWork` | [`PrismaUnitOfWork`](../../../../shared/infrastructure/prisma/prisma-unit-of-work.md#prismaunitofwork) |

###### Returns

[`PrismaActivityLogRepository`](#prismaactivitylogrepository)

###### Overrides

[`ActivityLogRepository`](../../application/ports/activity-log.repository.md#abstract-activitylogrepository).[`constructor`](../../application/ports/activity-log.repository.md#constructor)

#### Methods

##### append()

```ts
append(
   entry, 
   userId, 
   includeRelations
): Prisma__task_activity_logClient<{
}, never, DefaultArgs, PrismaClientOptions>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `entry` | [`NewActivityEntry`](../../application/ports/activity-log.repository.md#newactivityentry) |
| `userId` | `number` |
| `includeRelations` | `boolean` |

###### Returns

`Prisma__task_activity_logClient`\<\{
\}, `never`, `DefaultArgs`, `PrismaClientOptions`\>

###### Overrides

[`ActivityLogRepository`](../../application/ports/activity-log.repository.md#abstract-activitylogrepository).[`append`](../../application/ports/activity-log.repository.md#append)

##### detachFromTask()

```ts
detachFromTask(taskId): Promise<void>;
```

Keeps a deleted task's history: its rows get `task_id = null` (Q8g).

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `taskId` | `number` |

###### Returns

`Promise`\<`void`\>

###### Overrides

[`ActivityLogRepository`](../../application/ports/activity-log.repository.md#abstract-activitylogrepository).[`detachFromTask`](../../application/ports/activity-log.repository.md#detachfromtask)

##### findForTask()

```ts
findForTask(taskId, includeRelations): PrismaPromise<object[]>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `taskId` | `number` |
| `includeRelations` | `boolean` |

###### Returns

`PrismaPromise`\<`object`[]\>

###### Overrides

[`ActivityLogRepository`](../../application/ports/activity-log.repository.md#abstract-activitylogrepository).[`findForTask`](../../application/ports/activity-log.repository.md#findfortask)

##### findPage()

```ts
findPage(query): Promise<{
  entries: (object & object)[];
  total: number;
}>;
```

All entries, newest first, including those of deleted tasks.

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `query` | [`ActivityLogQuery`](../../application/ports/activity-log.repository.md#activitylogquery) |

###### Returns

`Promise`\<\{
  `entries`: (`object` & `object`)[];
  `total`: `number`;
\}\>

###### Overrides

[`ActivityLogRepository`](../../application/ports/activity-log.repository.md#abstract-activitylogrepository).[`findPage`](../../application/ports/activity-log.repository.md#findpage)
