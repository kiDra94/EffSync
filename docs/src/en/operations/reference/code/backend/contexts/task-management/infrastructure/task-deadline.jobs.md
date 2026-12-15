---
description: "contexts/task-management/infrastructure/task-deadline.jobs in EffSync's backend code: its exports and their doc comments."
---

# contexts/task-management/infrastructure/task-deadline.jobs

## Classes

### TaskDeadlineJobs

The schedule of the deadline jobs (EmailCronService before M23). The
cron scheduler is registered by `ScheduleModule.forRoot()` in AppModule.
A failing run is logged; the next run tries again.

#### Constructors

##### Constructor

```ts
new TaskDeadlineJobs(deadlines): TaskDeadlineJobs;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `deadlines` | [`TaskDeadlinesService`](../application/task-deadlines.service.md#taskdeadlinesservice) |

###### Returns

[`TaskDeadlineJobs`](#taskdeadlinejobs)

#### Methods

##### checkDeadlines()

```ts
checkDeadlines(): Promise<void>;
```

###### Returns

`Promise`\<`void`\>

##### checkOverdueDeadlines()

```ts
checkOverdueDeadlines(): Promise<void>;
```

###### Returns

`Promise`\<`void`\>
