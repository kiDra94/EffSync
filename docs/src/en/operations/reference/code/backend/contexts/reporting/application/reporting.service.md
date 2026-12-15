---
description: "contexts/reporting/application/reporting.service in EffSync's backend code: its exports and their doc comments."
---

# contexts/reporting/application/reporting.service

## Classes

### ReportingService

The dashboard metrics (FA-30 to FA-35, M24), over the tasks the user sees
in the task list.

#### Constructors

##### Constructor

```ts
new ReportingService(reporting, visibility): ReportingService;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `reporting` | [`ReportingRepository`](ports/reporting.repository.md#abstract-reportingrepository) |
| `visibility` | [`TaskVisibilityService`](../../task-management/application/task-visibility.service.md#taskvisibilityservice) |

###### Returns

[`ReportingService`](#reportingservice)

#### Methods

##### getActiveProjects()

```ts
getActiveProjects(user): Promise<object[]>;
```

FA-30, FA-34 (T41, T39, decision Q2): active projects with their progress.

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `user` | `MetricsUser` |

###### Returns

`Promise`\<`object`[]\>

##### getStatusDistribution()

```ts
getStatusDistribution(user): Promise<{
  data: number[];
  labels: string[];
  total: number;
}>;
```

FA-32: tasks per status, overdue ones separately (the donut chart).

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `user` | `MetricsUser` |

###### Returns

`Promise`\<\{
  `data`: `number`[];
  `labels`: `string`[];
  `total`: `number`;
\}\>

##### getTaskProgress()

```ts
getTaskProgress(user): Promise<{
  averageProgress: number;
  completedTasks: number;
  completionRate: number;
  openTasks: number;
  overtasks: number;
  percentageOverdue: number;
  totalTasks: number;
}>;
```

FA-31: total, open, completed and overdue tasks.

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `user` | `MetricsUser` |

###### Returns

`Promise`\<\{
  `averageProgress`: `number`;
  `completedTasks`: `number`;
  `completionRate`: `number`;
  `openTasks`: `number`;
  `overtasks`: `number`;
  `percentageOverdue`: `number`;
  `totalTasks`: `number`;
\}\>

##### getTasksByStatus()

```ts
getTasksByStatus(user): Promise<Record<string, TaskStatRow[]>>;
```

The scope's tasks grouped by status.

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `user` | `MetricsUser` |

###### Returns

`Promise`\<`Record`\<`string`, [`TaskStatRow`](ports/reporting.repository.md#taskstatrow)[]\>\>

##### getTopMembers()

```ts
getTopMembers(user): Promise<MemberCount[]>;
```

FA-35 (T40): the five members with the most completed tasks.

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `user` | `MetricsUser` |

###### Returns

`Promise`\<[`MemberCount`](ports/reporting.repository.md#membercount)[]\>

##### getTrends()

```ts
getTrends(
   user, 
   period, 
   now?
): Promise<TrendSeries>;
```

FA-33 (T37, decision A4): created and completed tasks per week or month.
The completion date is the last change of a completed task (no schema
change; see PROGRESS.md M24).

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `user` | `MetricsUser` |
| `period` | [`TrendPeriod`](../domain/trends.md#trendperiod) |
| `now?` | `Date` |

###### Returns

`Promise`\<[`TrendSeries`](../domain/trends.md#trendseries)\>
