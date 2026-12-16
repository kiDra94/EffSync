---
description: "contexts/task-management/infrastructure/persistence/prisma-task.repository in EffSync's backend code: its exports and their doc comments."
---

# contexts/task-management/infrastructure/persistence/prisma-task.repository

## Classes

### PrismaTaskRepository

TaskRepository on Prisma: the queries TasksService made before M15
(decision G1). All of them go through the unit of work, so a use case's
writes commit together.

#### Extends

- [`TaskRepository`](../../application/ports/task.repository.md#abstract-taskrepository)

#### Constructors

##### Constructor

```ts
new PrismaTaskRepository(unitOfWork): PrismaTaskRepository;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `unitOfWork` | [`PrismaUnitOfWork`](../../../../shared/infrastructure/prisma/prisma-unit-of-work.md#prismaunitofwork) |

###### Returns

[`PrismaTaskRepository`](#prismataskrepository)

###### Overrides

[`TaskRepository`](../../application/ports/task.repository.md#abstract-taskrepository).[`constructor`](../../application/ports/task.repository.md#constructor)

#### Methods

##### addMember()

```ts
addMember(taskId, userId): Promise<void>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `taskId` | `number` |
| `userId` | `number` |

###### Returns

`Promise`\<`void`\>

###### Overrides

[`TaskRepository`](../../application/ports/task.repository.md#abstract-taskrepository).[`addMember`](../../application/ports/task.repository.md#addmember)

##### completeAll()

```ts
completeAll(taskIds): Promise<void>;
```

Completes the tasks that aren't yet, with progress 100: a completed task
completes its subtasks.

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `taskIds` | `number`[] |

###### Returns

`Promise`\<`void`\>

###### Overrides

[`TaskRepository`](../../application/ports/task.repository.md#abstract-taskrepository).[`completeAll`](../../application/ports/task.repository.md#completeall)

##### completeTasks()

```ts
completeTasks(taskIds): Promise<void>;
```

Completes the tasks, with progress 100: every student's submission is
graded (T119).

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `taskIds` | `number`[] |

###### Returns

`Promise`\<`void`\>

###### Overrides

[`TaskRepository`](../../application/ports/task.repository.md#abstract-taskrepository).[`completeTasks`](../../application/ports/task.repository.md#completetasks)

##### countSubtasks()

```ts
countSubtasks(taskId): PrismaPromise<number>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `taskId` | `number` |

###### Returns

`PrismaPromise`\<`number`\>

###### Overrides

[`TaskRepository`](../../application/ports/task.repository.md#abstract-taskrepository).[`countSubtasks`](../../application/ports/task.repository.md#countsubtasks)

##### create()

```ts
create(data): Prisma__tasksClient<object & object, never, DefaultArgs, PrismaClientOptions>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `data` | `tasksUncheckedCreateInput` |

###### Returns

`Prisma__tasksClient`\<`object` & `object`, `never`, `DefaultArgs`, `PrismaClientOptions`\>

###### Overrides

[`TaskRepository`](../../application/ports/task.repository.md#abstract-taskrepository).[`create`](../../application/ports/task.repository.md#create)

##### delete()

```ts
delete(taskId): Promise<void>;
```

Deletes the task with its comments, grading remarks and document links,
and detaches its chat rooms. Its activity-log rows stay (decision Q8g).

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `taskId` | `number` |

###### Returns

`Promise`\<`void`\>

###### Overrides

[`TaskRepository`](../../application/ports/task.repository.md#abstract-taskrepository).[`delete`](../../application/ports/task.repository.md#delete)

##### findAllByCreator()

```ts
findAllByCreator(createdBy, includeRelations): PrismaPromise<object[]>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `createdBy` | `number` |
| `includeRelations` | `boolean` |

###### Returns

`PrismaPromise`\<`object`[]\>

###### Overrides

[`TaskRepository`](../../application/ports/task.repository.md#abstract-taskrepository).[`findAllByCreator`](../../application/ports/task.repository.md#findallbycreator)

##### findById()

```ts
findById(taskId): Prisma__tasksClient<
  | {
}
| null, null, DefaultArgs, PrismaClientOptions>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `taskId` | `number` |

###### Returns

`Prisma__tasksClient`\<
  \| \{
\}
  \| `null`, `null`, `DefaultArgs`, `PrismaClientOptions`\>

###### Overrides

[`TaskRepository`](../../application/ports/task.repository.md#abstract-taskrepository).[`findById`](../../application/ports/task.repository.md#findbyid)

##### findChatParticipants()

```ts
findChatParticipants(taskId): Prisma__tasksClient<
  | {
  assigned_to: number | null;
  created_by: number;
  task_members: object[];
  title: string | null;
}
| null, null, DefaultArgs, PrismaClientOptions>;
```

The title and the people of a task (creator, assignee, members), for its chat (M21).

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `taskId` | `number` |

###### Returns

`Prisma__tasksClient`\<
  \| \{
  `assigned_to`: `number` \| `null`;
  `created_by`: `number`;
  `task_members`: `object`[];
  `title`: `string` \| `null`;
\}
  \| `null`, `null`, `DefaultArgs`, `PrismaClientOptions`\>

###### Overrides

[`TaskRepository`](../../application/ports/task.repository.md#abstract-taskrepository).[`findChatParticipants`](../../application/ports/task.repository.md#findchatparticipants)

##### findChildIds()

```ts
findChildIds(parentId): Promise<number[]>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `parentId` | `number` |

###### Returns

`Promise`\<`number`[]\>

###### Overrides

[`TaskRepository`](../../application/ports/task.repository.md#abstract-taskrepository).[`findChildIds`](../../application/ports/task.repository.md#findchildids)

##### findCompletedChildIds()

```ts
findCompletedChildIds(parentId): Promise<number[]>;
```

The ids of the task's completed direct subtasks.

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `parentId` | `number` |

###### Returns

`Promise`\<`number`[]\>

###### Overrides

[`TaskRepository`](../../application/ports/task.repository.md#abstract-taskrepository).[`findCompletedChildIds`](../../application/ports/task.repository.md#findcompletedchildids)

##### findCompletionSnapshots()

```ts
findCompletionSnapshots(taskIds): PrismaPromise<object[]>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `taskIds` | `number`[] |

###### Returns

`PrismaPromise`\<`object`[]\>

###### Overrides

[`TaskRepository`](../../application/ports/task.repository.md#abstract-taskrepository).[`findCompletionSnapshots`](../../application/ports/task.repository.md#findcompletionsnapshots)

##### findDueBetween()

```ts
findDueBetween(from, to): Promise<object[]>;
```

Open, unlocked tasks with an assignee and a deadline in the range, with
the assignee's ID and e-mail (the daily reminder, T46, M23).

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `from` | `Date` |
| `to` | `Date` |

###### Returns

`Promise`\<`object`[]\>

###### Overrides

[`TaskRepository`](../../application/ports/task.repository.md#abstract-taskrepository).[`findDueBetween`](../../application/ports/task.repository.md#findduebetween)

##### findGradedSubmissions()

```ts
findGradedSubmissions(studentIds, taskIds): Promise<object[]>;
```

Graded submissions of these students for these tasks, with the tasks they belong to.

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `studentIds` | `number`[] |
| `taskIds` | `number`[] |

###### Returns

`Promise`\<`object`[]\>

###### Overrides

[`TaskRepository`](../../application/ports/task.repository.md#abstract-taskrepository).[`findGradedSubmissions`](../../application/ports/task.repository.md#findgradedsubmissions)

##### findMemberIds()

```ts
findMemberIds(taskId): Promise<number[]>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `taskId` | `number` |

###### Returns

`Promise`\<`number`[]\>

###### Overrides

[`TaskRepository`](../../application/ports/task.repository.md#abstract-taskrepository).[`findMemberIds`](../../application/ports/task.repository.md#findmemberids)

##### findMembersOf()

```ts
findMembersOf(taskIds): PrismaPromise<object[]>;
```

The explicit members of these tasks.

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `taskIds` | `number`[] |

###### Returns

`PrismaPromise`\<`object`[]\>

###### Overrides

[`TaskRepository`](../../application/ports/task.repository.md#abstract-taskrepository).[`findMembersOf`](../../application/ports/task.repository.md#findmembersof)

##### findOverdueUnlocked()

```ts
findOverdueUnlocked(now): Promise<object[]>;
```

Open, unlocked tasks with an assignee whose deadline has passed (feature #27).

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `now` | `Date` |

###### Returns

`Promise`\<`object`[]\>

###### Overrides

[`TaskRepository`](../../application/ports/task.repository.md#abstract-taskrepository).[`findOverdueUnlocked`](../../application/ports/task.repository.md#findoverdueunlocked)

##### findPage()

```ts
findPage(
   filter, 
   scope, 
   page
): Promise<{
  tasks: object[];
  total: number;
}>;
```

One page of GET /tasks. `scope` limits it to a student's visible set
(decision B3); the filters, the sorting and the count apply within it,
inside the database (M37).

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `filter` | [`TaskListFilter`](../../application/ports/task-records.md#tasklistfilter) |
| `scope` | [`TaskScope`](../../../../shared/application/task-scope.md#taskscope) |
| `page` | [`TaskPageRequest`](../../application/ports/task-records.md#taskpagerequest) |

###### Returns

`Promise`\<\{
  `tasks`: `object`[];
  `total`: `number`;
\}\>

###### Overrides

[`TaskRepository`](../../application/ports/task.repository.md#abstract-taskrepository).[`findPage`](../../application/ports/task.repository.md#findpage)

##### findParentLink()

```ts
findParentLink(taskId): Prisma__tasksClient<
  | {
  parent_task_id: number | null;
  task_id: number;
}
| null, null, DefaultArgs, PrismaClientOptions>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `taskId` | `number` |

###### Returns

`Prisma__tasksClient`\<
  \| \{
  `parent_task_id`: `number` \| `null`;
  `task_id`: `number`;
\}
  \| `null`, `null`, `DefaultArgs`, `PrismaClientOptions`\>

###### Overrides

[`TaskRepository`](../../application/ports/task.repository.md#abstract-taskrepository).[`findParentLink`](../../application/ports/task.repository.md#findparentlink)

##### findParticipantProfiles()

```ts
findParticipantProfiles(userIds): PrismaPromise<object[]>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `userIds` | `number`[] |

###### Returns

`PrismaPromise`\<`object`[]\>

###### Overrides

[`TaskRepository`](../../application/ports/task.repository.md#abstract-taskrepository).[`findParticipantProfiles`](../../application/ports/task.repository.md#findparticipantprofiles)

##### findRow()

```ts
findRow(taskId, includeRelations): Prisma__tasksClient<
  | {
}
| null, null, DefaultArgs, PrismaClientOptions>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `taskId` | `number` |
| `includeRelations` | `boolean` |

###### Returns

`Prisma__tasksClient`\<
  \| \{
\}
  \| `null`, `null`, `DefaultArgs`, `PrismaClientOptions`\>

###### Overrides

[`TaskRepository`](../../application/ports/task.repository.md#abstract-taskrepository).[`findRow`](../../application/ports/task.repository.md#findrow)

##### findSubmissionsOf()

```ts
findSubmissionsOf(taskId, userId): PrismaPromise<object[]>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `taskId` | `number` |
| `userId` | `number` |

###### Returns

`PrismaPromise`\<`object`[]\>

###### Overrides

[`TaskRepository`](../../application/ports/task.repository.md#abstract-taskrepository).[`findSubmissionsOf`](../../application/ports/task.repository.md#findsubmissionsof)

##### findSubtasks()

```ts
findSubtasks(parentId, includeRelations): PrismaPromise<object[]>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `parentId` | `number` |
| `includeRelations` | `boolean` |

###### Returns

`PrismaPromise`\<`object`[]\>

###### Overrides

[`TaskRepository`](../../application/ports/task.repository.md#abstract-taskrepository).[`findSubtasks`](../../application/ports/task.repository.md#findsubtasks)

##### findWithCompletionRule()

```ts
findWithCompletionRule(): PrismaPromise<object[]>;
```

Every task that has a completion rule.

###### Returns

`PrismaPromise`\<`object`[]\>

###### Overrides

[`TaskRepository`](../../application/ports/task.repository.md#abstract-taskrepository).[`findWithCompletionRule`](../../application/ports/task.repository.md#findwithcompletionrule)

##### isVisibleTo()

```ts
isVisibleTo(taskId, userId): Promise<boolean>;
```

Whether the task is in the user's visible set: one upward query, false for a missing task.

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `taskId` | `number` |
| `userId` | `number` |

###### Returns

`Promise`\<`boolean`\>

###### Overrides

[`TaskRepository`](../../application/ports/task.repository.md#abstract-taskrepository).[`isVisibleTo`](../../application/ports/task.repository.md#isvisibleto)

##### priorityExists()

```ts
priorityExists(priorityId): Promise<boolean>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `priorityId` | `number` |

###### Returns

`Promise`\<`boolean`\>

###### Overrides

[`TaskRepository`](../../application/ports/task.repository.md#abstract-taskrepository).[`priorityExists`](../../application/ports/task.repository.md#priorityexists)

##### setTags()

```ts
setTags(taskId, names): Promise<void>;
```

Replaces the task's tags; unknown names become new tags (T59).

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `taskId` | `number` |
| `names` | `string`[] |

###### Returns

`Promise`\<`void`\>

###### Overrides

[`TaskRepository`](../../application/ports/task.repository.md#abstract-taskrepository).[`setTags`](../../application/ports/task.repository.md#settags)

##### update()

```ts
update(taskId, data): Prisma__tasksClient<object & object, never, DefaultArgs, PrismaClientOptions>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `taskId` | `number` |
| `data` | `tasksUncheckedUpdateInput` |

###### Returns

`Prisma__tasksClient`\<`object` & `object`, `never`, `DefaultArgs`, `PrismaClientOptions`\>

###### Overrides

[`TaskRepository`](../../application/ports/task.repository.md#abstract-taskrepository).[`update`](../../application/ports/task.repository.md#update)

##### updateRow()

```ts
updateRow(taskId, data): Prisma__tasksClient<{
}, never, DefaultArgs, PrismaClientOptions>;
```

An update that returns only the task row (status, locks).

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `taskId` | `number` |
| `data` | `tasksUncheckedUpdateInput` |

###### Returns

`Prisma__tasksClient`\<\{
\}, `never`, `DefaultArgs`, `PrismaClientOptions`\>

###### Overrides

[`TaskRepository`](../../application/ports/task.repository.md#abstract-taskrepository).[`updateRow`](../../application/ports/task.repository.md#updaterow)
