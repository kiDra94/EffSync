---
description: "contexts/task-management/application/task-completion.service in EffSync's backend code: its exports and their doc comments."
---

# contexts/task-management/application/task-completion.service

## Classes

### TaskCompletionService

When tasks complete by themselves: a parent whose completion rule holds
(T53), and a task whose student participants all have a graded submission
(read-time recalculation, T119; M17 unifies it with grading).

#### Constructors

##### Constructor

```ts
new TaskCompletionService(
   tasks, 
   realtime, 
   notifications
): TaskCompletionService;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `tasks` | [`TaskRepository`](ports/task.repository.md#abstract-taskrepository) |
| `realtime` | [`TaskRealtime`](ports/task-realtime.md#abstract-taskrealtime) |
| `notifications` | [`TaskNotificationsService`](task-notifications.service.md#tasknotificationsservice) |

###### Returns

[`TaskCompletionService`](#taskcompletionservice)

#### Methods

##### checkAndAutoComplete()

```ts
checkAndAutoComplete(childTaskId): Promise<void>;
```

Re-evaluates every parent whose completion rule refers to the task.

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `childTaskId` | `number` |

###### Returns

`Promise`\<`void`\>

##### completeAfterGrading()

```ts
completeAfterGrading(taskIds): Promise<void>;
```

After a grade (documents): completes the linked tasks whose students are
all graded, then treats it like any status change: the parents' rules are
re-checked (T53), and the people involved get the realtime update and
the notification (T107, T72).

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `taskIds` | `number`[] |

###### Returns

`Promise`\<`void`\>

##### completeIfAllStudentsGraded()

```ts
completeIfAllStudentsGraded(tasks): Promise<Set<number>>;
```

Completion from grades (T119, problems 2 and 3): a task becomes COMPLETED
once every student participant (creator, assignee or member with a
student profile or the Student role) has a graded submission for it.
The one implementation for grading (documents) and the read paths; it
needs four queries for any number of tasks.

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `tasks` | [`TaskCompletionSnapshot`](ports/task-records.md#taskcompletionsnapshot)[] |

###### Returns

`Promise`\<`Set`\<`number`\>\>

the ids of the tasks this call completed.

##### completeParentsOf()

```ts
completeParentsOf(childTaskId): Promise<ParentChange[]>;
```

Updates the parents whose completion rule refers to the task and returns
the realtime events, to send once the use case has committed.

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `childTaskId` | `number` |

###### Returns

`Promise`\<`ParentChange`[]\>

##### notify()

```ts
notify(changes): void;
```

Sends the realtime update of each changed parent to everyone involved (T107).

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `changes` | `ParentChange`[] |

###### Returns

`void`
