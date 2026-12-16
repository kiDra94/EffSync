---
description: "contexts/task-management/application/ports/task.repository in EffSync's backend code: its exports and their doc comments."
---

# contexts/task-management/application/ports/task.repository

## Classes

### `abstract` TaskRepository

Tasks (port; Prisma in infrastructure). Each method is one of the queries
TasksService made before M15 (decision G1); writes join the use case's
unit of work.

#### Extended by

- [`PrismaTaskRepository`](../../infrastructure/persistence/prisma-task.repository.md#prismataskrepository)

#### Constructors

##### Constructor

```ts
new TaskRepository(): TaskRepository;
```

###### Returns

[`TaskRepository`](#abstract-taskrepository)

#### Methods

##### addMember()

```ts
abstract addMember(taskId, userId): Promise<void>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `taskId` | `number` |
| `userId` | `number` |

###### Returns

`Promise`\<`void`\>

##### completeAll()

```ts
abstract completeAll(taskIds): Promise<void>;
```

Completes the tasks that aren't yet, with progress 100: a completed task
completes its subtasks.

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `taskIds` | `number`[] |

###### Returns

`Promise`\<`void`\>

##### completeTasks()

```ts
abstract completeTasks(taskIds): Promise<void>;
```

Completes the tasks, with progress 100: every student's submission is
graded (T119).

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `taskIds` | `number`[] |

###### Returns

`Promise`\<`void`\>

##### countSubtasks()

```ts
abstract countSubtasks(taskId): Promise<number>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `taskId` | `number` |

###### Returns

`Promise`\<`number`\>

##### create()

```ts
abstract create(data): Promise<object & object>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `data` | `tasksUncheckedCreateInput` |

###### Returns

`Promise`\<`object` & `object`\>

##### delete()

```ts
abstract delete(taskId): Promise<void>;
```

Deletes the task with its comments, grading remarks and document links,
and detaches its chat rooms. Its activity-log rows stay (decision Q8g).

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `taskId` | `number` |

###### Returns

`Promise`\<`void`\>

##### findAllByCreator()

```ts
abstract findAllByCreator(createdBy, includeRelations): Promise<TaskRow[]>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `createdBy` | `number` |
| `includeRelations` | `boolean` |

###### Returns

`Promise`\<[`TaskRow`](task-records.md#taskrow)[]\>

##### findById()

```ts
abstract findById(taskId): Promise<
  | {
}
| null>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `taskId` | `number` |

###### Returns

`Promise`\<
  \| \{
\}
  \| `null`\>

##### findChatParticipants()

```ts
abstract findChatParticipants(taskId): Promise<
  | {
  assigned_to: number | null;
  created_by: number;
  task_members: object[];
  title: string | null;
}
| null>;
```

The title and the people of a task (creator, assignee, members), for its chat (M21).

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `taskId` | `number` |

###### Returns

`Promise`\<
  \| \{
  `assigned_to`: `number` \| `null`;
  `created_by`: `number`;
  `task_members`: `object`[];
  `title`: `string` \| `null`;
\}
  \| `null`\>

##### findChildIds()

```ts
abstract findChildIds(parentId): Promise<number[]>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `parentId` | `number` |

###### Returns

`Promise`\<`number`[]\>

##### findCompletedChildIds()

```ts
abstract findCompletedChildIds(parentId): Promise<number[]>;
```

The ids of the task's completed direct subtasks.

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `parentId` | `number` |

###### Returns

`Promise`\<`number`[]\>

##### findCompletionSnapshots()

```ts
abstract findCompletionSnapshots(taskIds): Promise<TaskCompletionSnapshot[]>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `taskIds` | `number`[] |

###### Returns

`Promise`\<[`TaskCompletionSnapshot`](task-records.md#taskcompletionsnapshot)[]\>

##### findDueBetween()

```ts
abstract findDueBetween(from, to): Promise<DeadlineTask[]>;
```

Open, unlocked tasks with an assignee and a deadline in the range, with
the assignee's ID and e-mail (the daily reminder, T46, M23).

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `from` | `Date` |
| `to` | `Date` |

###### Returns

`Promise`\<[`DeadlineTask`](#deadlinetask)[]\>

##### findGradedSubmissions()

```ts
abstract findGradedSubmissions(studentIds, taskIds): Promise<object[]>;
```

Graded submissions of these students for these tasks, with the tasks they belong to.

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `studentIds` | `number`[] |
| `taskIds` | `number`[] |

###### Returns

`Promise`\<`object`[]\>

##### findMemberIds()

```ts
abstract findMemberIds(taskId): Promise<number[]>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `taskId` | `number` |

###### Returns

`Promise`\<`number`[]\>

##### findMembersOf()

```ts
abstract findMembersOf(taskIds): Promise<object[]>;
```

The explicit members of these tasks.

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `taskIds` | `number`[] |

###### Returns

`Promise`\<`object`[]\>

##### findOverdueUnlocked()

```ts
abstract findOverdueUnlocked(now): Promise<DeadlineTask[]>;
```

Open, unlocked tasks with an assignee whose deadline has passed (feature #27).

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `now` | `Date` |

###### Returns

`Promise`\<[`DeadlineTask`](#deadlinetask)[]\>

##### findPage()

```ts
abstract findPage(
   filter, 
   scope, 
   page
): Promise<{
  tasks: TaskRow[];
  total: number;
}>;
```

One page of GET /tasks. `scope` limits it to a student's visible set
(decision B3); the filters, the sorting and the count apply within it,
inside the database (M37).

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `filter` | [`TaskListFilter`](task-records.md#tasklistfilter) |
| `scope` | [`TaskScope`](../../../../shared/application/task-scope.md#taskscope) |
| `page` | [`TaskPageRequest`](task-records.md#taskpagerequest) |

###### Returns

`Promise`\<\{
  `tasks`: [`TaskRow`](task-records.md#taskrow)[];
  `total`: `number`;
\}\>

##### findParentLink()

```ts
abstract findParentLink(taskId): Promise<ParentLinkRecord | null>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `taskId` | `number` |

###### Returns

`Promise`\<[`ParentLinkRecord`](task-records.md#parentlinkrecord) \| `null`\>

##### findParticipantProfiles()

```ts
abstract findParticipantProfiles(userIds): Promise<object[]>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `userIds` | `number`[] |

###### Returns

`Promise`\<`object`[]\>

##### findRow()

```ts
abstract findRow(taskId, includeRelations): Promise<TaskRow | null>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `taskId` | `number` |
| `includeRelations` | `boolean` |

###### Returns

`Promise`\<[`TaskRow`](task-records.md#taskrow) \| `null`\>

##### findSubmissionsOf()

```ts
abstract findSubmissionsOf(taskId, userId): Promise<object[]>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `taskId` | `number` |
| `userId` | `number` |

###### Returns

`Promise`\<`object`[]\>

##### findSubtasks()

```ts
abstract findSubtasks(parentId, includeRelations): Promise<TaskRow[]>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `parentId` | `number` |
| `includeRelations` | `boolean` |

###### Returns

`Promise`\<[`TaskRow`](task-records.md#taskrow)[]\>

##### findWithCompletionRule()

```ts
abstract findWithCompletionRule(): Promise<object[]>;
```

Every task that has a completion rule.

###### Returns

`Promise`\<`object`[]\>

##### isVisibleTo()

```ts
abstract isVisibleTo(taskId, userId): Promise<boolean>;
```

Whether the task is in the user's visible set: one upward query, false for a missing task.

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `taskId` | `number` |
| `userId` | `number` |

###### Returns

`Promise`\<`boolean`\>

##### priorityExists()

```ts
abstract priorityExists(priorityId): Promise<boolean>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `priorityId` | `number` |

###### Returns

`Promise`\<`boolean`\>

##### setTags()

```ts
abstract setTags(taskId, names): Promise<void>;
```

Replaces the task's tags; unknown names become new tags (T59).

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `taskId` | `number` |
| `names` | `string`[] |

###### Returns

`Promise`\<`void`\>

##### update()

```ts
abstract update(taskId, data): Promise<object & object>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `taskId` | `number` |
| `data` | `tasksUncheckedUpdateInput` |

###### Returns

`Promise`\<`object` & `object`\>

##### updateRow()

```ts
abstract updateRow(taskId, data): Promise<{
}>;
```

An update that returns only the task row (status, locks).

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `taskId` | `number` |
| `data` | `tasksUncheckedUpdateInput` |

###### Returns

`Promise`\<\{
\}\>

## Interfaces

### DeadlineTask

A task the deadline jobs work on, with its assignee (M23).

#### Properties

| Property | Type |
| ------ | ------ |
| <a id="property-assignee"></a> `assignee` | `object` |
| `assignee.email` | `string` \| `null` |
| `assignee.user_id` | `number` |
| <a id="property-deadline"></a> `deadline` | `Date` \| `null` |
| <a id="property-task-id"></a> `task_id` | `number` |
| <a id="property-title"></a> `title` | `string` \| `null` |
