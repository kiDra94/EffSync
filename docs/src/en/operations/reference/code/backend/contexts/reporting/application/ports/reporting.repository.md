---
description: "contexts/reporting/application/ports/reporting.repository in EffSync's backend code: its exports and their doc comments."
---

# contexts/reporting/application/ports/reporting.repository

## Classes

### `abstract` ReportingRepository

Read-only task statistics for the dashboard (port; Prisma in
infrastructure). reporting reads the task tables directly: it writes
nothing (GOALS.md M24 step 1).

#### Extended by

- [`PrismaReportingRepository`](../../infrastructure/persistence/prisma-reporting.repository.md#prismareportingrepository)

#### Constructors

##### Constructor

```ts
new ReportingRepository(): ReportingRepository;
```

###### Returns

[`ReportingRepository`](#abstract-reportingrepository)

#### Methods

##### countByStatus()

```ts
abstract countByStatus(scope, now): Promise<StatusCount[]>;
```

The scope's task counts per status and overdue flag at `now`.

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `scope` | [`TaskScope`](../../../../shared/application/task-scope.md#taskscope) |
| `now` | `Date` |

###### Returns

`Promise`\<[`StatusCount`](#statuscount)[]\>

##### countSubtrees()

```ts
abstract countSubtrees(projectIds): Promise<Map<number, SubtreeCount>>;
```

Per project: all tasks below it and the completed ones.

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `projectIds` | `number`[] |

###### Returns

`Promise`\<`Map`\<`number`, [`SubtreeCount`](../../domain/projects.md#subtreecount)\>\>

##### findActiveProjects()

```ts
abstract findActiveProjects(scope): Promise<ProjectRow[]>;
```

Top-level tasks that aren't completed (decision Q2).

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `scope` | [`TaskScope`](../../../../shared/application/task-scope.md#taskscope) |

###### Returns

`Promise`\<`ProjectRow`[]\>

##### findTasks()

```ts
abstract findTasks(scope): Promise<TaskStatRow[]>;
```

The scope's tasks, ordered by status (the queries MetricsService made before M24).

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `scope` | [`TaskScope`](../../../../shared/application/task-scope.md#taskscope) |

###### Returns

`Promise`\<[`TaskStatRow`](#taskstatrow)[]\>

##### findTopAssignees()

```ts
abstract findTopAssignees(scope, limit): Promise<MemberCount[]>;
```

The assignees with the most completed tasks in the scope.

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `scope` | [`TaskScope`](../../../../shared/application/task-scope.md#taskscope) |
| `limit` | `number` |

###### Returns

`Promise`\<[`MemberCount`](#membercount)[]\>

##### findTrendRows()

```ts
abstract findTrendRows(scope, since): Promise<TrendTaskRow[]>;
```

Tasks created or changed since the date.

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `scope` | [`TaskScope`](../../../../shared/application/task-scope.md#taskscope) |
| `since` | `Date` |

###### Returns

`Promise`\<`TrendTaskRow`[]\>

## Interfaces

### MemberCount

An assignee and how many tasks they completed.

#### Properties

| Property | Type |
| ------ | ------ |
| <a id="property-completed"></a> `completed` | `number` |
| <a id="property-firstname"></a> `firstname` | `string` |
| <a id="property-lastname"></a> `lastname` | `string` |
| <a id="property-user-id"></a> `user_id` | `number` |

***

### StatusCount

The scope's tasks per status and overdue flag (M37: counted in SQL).

#### Properties

| Property | Type | Description |
| ------ | ------ | ------ |
| <a id="property-count"></a> `count` | `number` | - |
| <a id="property-overdue"></a> `overdue` | `boolean` | Past its deadline and not completed. |
| <a id="property-progress"></a> `progress` | `number` | The sum of the tasks' progress (none counts as 0). |
| <a id="property-status"></a> `status` | `string` \| `null` | - |

***

### TaskStatRow

A task as the dashboard's status lists show it.

#### Properties

| Property | Type |
| ------ | ------ |
| <a id="property-deadline"></a> `deadline` | `Date` \| `null` |
| <a id="property-progress-1"></a> `progress` | `number` \| `null` |
| <a id="property-status-1"></a> `status` | `string` \| `null` |
| <a id="property-task-id"></a> `task_id` | `number` |
| <a id="property-title"></a> `title` | `string` \| `null` |

## References

### TaskScope

Re-exports [TaskScope](../../../../shared/application/task-scope.md#taskscope)
