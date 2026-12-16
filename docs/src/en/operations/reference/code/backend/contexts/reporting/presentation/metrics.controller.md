---
description: "contexts/reporting/presentation/metrics.controller in EffSync's backend code: its exports and their doc comments."
---

# contexts/reporting/presentation/metrics.controller

## Classes

### MetricsController

The dashboard metrics (FA-30 to FA-35), read-only.

#### Constructors

##### Constructor

```ts
new MetricsController(reporting): MetricsController;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `reporting` | [`ReportingService`](../application/reporting.service.md#reportingservice) |

###### Returns

[`MetricsController`](#metricscontroller)

#### Methods

##### getActiveProjects()

```ts
getActiveProjects(req): Promise<object[]>;
```

FA-30, FA-34: active projects with their progress (M24).

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `req` | [`AuthenticatedRequest`](../../identity-access/presentation/security/authenticated-request.md#authenticatedrequest) |

###### Returns

`Promise`\<`object`[]\>

##### getStatusDistribution()

```ts
getStatusDistribution(req): Promise<{
  data: number[];
  labels: string[];
  total: number;
}>;
```

FA-32: tasks per status (donut chart).

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `req` | [`AuthenticatedRequest`](../../identity-access/presentation/security/authenticated-request.md#authenticatedrequest) |

###### Returns

`Promise`\<\{
  `data`: `number`[];
  `labels`: `string`[];
  `total`: `number`;
\}\>

##### getTaskProgress()

```ts
getTaskProgress(req): Promise<{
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
| `req` | [`AuthenticatedRequest`](../../identity-access/presentation/security/authenticated-request.md#authenticatedrequest) |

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
getTasksByStatus(req): Promise<Record<string, TaskStatRow[]>>;
```

The tasks grouped by status.

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `req` | [`AuthenticatedRequest`](../../identity-access/presentation/security/authenticated-request.md#authenticatedrequest) |

###### Returns

`Promise`\<`Record`\<`string`, [`TaskStatRow`](../application/ports/reporting.repository.md#taskstatrow)[]\>\>

##### getTopMembers()

```ts
getTopMembers(req): Promise<MemberCount[]>;
```

FA-35: the top 5 members by completed tasks (M24).

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `req` | [`AuthenticatedRequest`](../../identity-access/presentation/security/authenticated-request.md#authenticatedrequest) |

###### Returns

`Promise`\<[`MemberCount`](../application/ports/reporting.repository.md#membercount)[]\>

##### getTrends()

```ts
getTrends(req, period?): Promise<TrendSeries>;
```

FA-33: created and completed tasks per week or month (M24).

###### Parameters

| Parameter | Type | Default value |
| ------ | ------ | ------ |
| `req` | [`AuthenticatedRequest`](../../identity-access/presentation/security/authenticated-request.md#authenticatedrequest) | `undefined` |
| `period?` | `string` | `"week"` |

###### Returns

`Promise`\<[`TrendSeries`](../domain/trends.md#trendseries)\>
