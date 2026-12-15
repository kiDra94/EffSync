---
description: "contexts/task-management/application/task-deadlines.service in EffSync's backend code: its exports and their doc comments."
---

# contexts/task-management/application/task-deadlines.service

## Classes

### TaskDeadlinesService

The deadline reminders (T46) and the overdue lock (feature #27), which
EmailCronService ran before M23. They are task rules, so they live in
task-management and reach mail and in-app notifications through the
notifications context's ports (no cycle between the two contexts).

#### Constructors

##### Constructor

```ts
new TaskDeadlinesService(
   tasks, 
   locking, 
   mailer, 
   notifier
): TaskDeadlinesService;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `tasks` | [`TaskRepository`](ports/task.repository.md#abstract-taskrepository) |
| `locking` | [`TaskLockingService`](task-locking.service.md#tasklockingservice) |
| `mailer` | [`DeadlineMailer`](../../notifications/application/deadline-mailer.md#abstract-deadlinemailer) |
| `notifier` | [`Notifier`](../../notifications/application/notifier.md#abstract-notifier) |

###### Returns

[`TaskDeadlinesService`](#taskdeadlinesservice)

#### Methods

##### lockOverdue()

```ts
lockOverdue(now?): Promise<void>;
```

Hourly: overdue open tasks are locked, and their assignees told.

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `now?` | `Date` |

###### Returns

`Promise`\<`void`\>

##### remindUpcoming()

```ts
remindUpcoming(now?): Promise<void>;
```

Daily: the assignees of open tasks due from now to the end of the third
day ahead (an already overdue task is the hourly job's, review M23).

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `now?` | `Date` |

###### Returns

`Promise`\<`void`\>
