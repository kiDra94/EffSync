---
description: "contexts/task-management/application/ports/activity-log.repository in EffSync's backend code: its exports and their doc comments."
---

# contexts/task-management/application/ports/activity-log.repository

## Classes

### `abstract` ActivityLogRepository

The task activity log (port); writes join the use case's unit of work.

#### Extended by

- [`PrismaActivityLogRepository`](../../infrastructure/persistence/prisma-activity-log.repository.md#prismaactivitylogrepository)

#### Constructors

##### Constructor

```ts
new ActivityLogRepository(): ActivityLogRepository;
```

###### Returns

[`ActivityLogRepository`](#abstract-activitylogrepository)

#### Methods

##### append()

```ts
abstract append(
   entry, 
   userId, 
   includeRelations
): Promise<{
}>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `entry` | [`NewActivityEntry`](#newactivityentry) |
| `userId` | `number` |
| `includeRelations` | `boolean` |

###### Returns

`Promise`\<\{
\}\>

##### detachFromTask()

```ts
abstract detachFromTask(taskId): Promise<void>;
```

Keeps a deleted task's history: its rows get `task_id = null` (Q8g).

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `taskId` | `number` |

###### Returns

`Promise`\<`void`\>

##### findForTask()

```ts
abstract findForTask(taskId, includeRelations): Promise<object[]>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `taskId` | `number` |
| `includeRelations` | `boolean` |

###### Returns

`Promise`\<`object`[]\>

##### findPage()

```ts
abstract findPage(query): Promise<{
  entries: (object & object)[];
  total: number;
}>;
```

All entries, newest first, including those of deleted tasks.

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `query` | [`ActivityLogQuery`](#activitylogquery) |

###### Returns

`Promise`\<\{
  `entries`: (`object` & `object`)[];
  `total`: `number`;
\}\>

## Interfaces

### ActivityLogQuery

Filters of the admin audit log GET /tasks/activity (T33, decision A2).

#### Properties

| Property | Type |
| ------ | ------ |
| <a id="property-action"></a> `action?` | `string` |
| <a id="property-from"></a> `from?` | `Date` |
| <a id="property-skip"></a> `skip` | `number` |
| <a id="property-take"></a> `take` | `number` |
| <a id="property-to"></a> `to?` | `Date` |
| <a id="property-userid"></a> `userId?` | `number` |

***

### NewActivityEntry

A new audit log entry: the task and what happened.

#### Properties

| Property | Type |
| ------ | ------ |
| <a id="property-action-1"></a> `action` | `string` |
| <a id="property-task-id"></a> `task_id` | `number` |
