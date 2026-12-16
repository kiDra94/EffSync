---
description: "contexts/reporting/infrastructure/persistence/prisma-reporting.repository in EffSync's backend code: its exports and their doc comments."
---

# contexts/reporting/infrastructure/persistence/prisma-reporting.repository

## Classes

### PrismaReportingRepository

Read-only statistics on Prisma (M24, MetricsService before). M37: every
query filters by the scope in SQL, so a student's visible set stays in
the database, and the counts are aggregated there.

#### Extends

- [`ReportingRepository`](../../application/ports/reporting.repository.md#abstract-reportingrepository)

#### Constructors

##### Constructor

```ts
new PrismaReportingRepository(prisma): PrismaReportingRepository;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `prisma` | [`PrismaService`](../../../../shared/infrastructure/prisma/prisma.service.md#prismaservice) |

###### Returns

[`PrismaReportingRepository`](#prismareportingrepository)

###### Overrides

[`ReportingRepository`](../../application/ports/reporting.repository.md#abstract-reportingrepository).[`constructor`](../../application/ports/reporting.repository.md#constructor)

#### Methods

##### countByStatus()

```ts
countByStatus(scope, now): Promise<StatusCount[]>;
```

The scope's task counts per status and overdue flag at `now`.

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `scope` | [`TaskScope`](../../../../shared/application/task-scope.md#taskscope) |
| `now` | `Date` |

###### Returns

`Promise`\<[`StatusCount`](../../application/ports/reporting.repository.md#statuscount)[]\>

###### Overrides

[`ReportingRepository`](../../application/ports/reporting.repository.md#abstract-reportingrepository).[`countByStatus`](../../application/ports/reporting.repository.md#countbystatus)

##### countSubtrees()

```ts
countSubtrees(projectIds): Promise<Map<number, SubtreeCount>>;
```

Per project: all tasks below it and the completed ones.

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `projectIds` | `number`[] |

###### Returns

`Promise`\<`Map`\<`number`, [`SubtreeCount`](../../domain/projects.md#subtreecount)\>\>

###### Overrides

[`ReportingRepository`](../../application/ports/reporting.repository.md#abstract-reportingrepository).[`countSubtrees`](../../application/ports/reporting.repository.md#countsubtrees)

##### findActiveProjects()

```ts
findActiveProjects(scope): PrismaPromise<object[]>;
```

Top-level tasks that aren't completed (decision Q2).

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `scope` | [`TaskScope`](../../../../shared/application/task-scope.md#taskscope) |

###### Returns

`PrismaPromise`\<`object`[]\>

###### Overrides

[`ReportingRepository`](../../application/ports/reporting.repository.md#abstract-reportingrepository).[`findActiveProjects`](../../application/ports/reporting.repository.md#findactiveprojects)

##### findTasks()

```ts
findTasks(scope): PrismaPromise<TaskStatRow[]>;
```

The scope's tasks, ordered by status (the queries MetricsService made before M24).

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `scope` | [`TaskScope`](../../../../shared/application/task-scope.md#taskscope) |

###### Returns

`PrismaPromise`\<[`TaskStatRow`](../../application/ports/reporting.repository.md#taskstatrow)[]\>

###### Overrides

[`ReportingRepository`](../../application/ports/reporting.repository.md#abstract-reportingrepository).[`findTasks`](../../application/ports/reporting.repository.md#findtasks)

##### findTopAssignees()

```ts
findTopAssignees(scope, limit): Promise<object[]>;
```

The assignees with the most completed tasks in the scope.

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `scope` | [`TaskScope`](../../../../shared/application/task-scope.md#taskscope) |
| `limit` | `number` |

###### Returns

`Promise`\<`object`[]\>

###### Overrides

[`ReportingRepository`](../../application/ports/reporting.repository.md#abstract-reportingrepository).[`findTopAssignees`](../../application/ports/reporting.repository.md#findtopassignees)

##### findTrendRows()

```ts
findTrendRows(scope, since): PrismaPromise<object[]>;
```

Tasks created or changed since the date.

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `scope` | [`TaskScope`](../../../../shared/application/task-scope.md#taskscope) |
| `since` | `Date` |

###### Returns

`PrismaPromise`\<`object`[]\>

###### Overrides

[`ReportingRepository`](../../application/ports/reporting.repository.md#abstract-reportingrepository).[`findTrendRows`](../../application/ports/reporting.repository.md#findtrendrows)
