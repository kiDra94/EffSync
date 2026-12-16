---
description: "contexts/task-management/domain/task in EffSync's backend code: its exports and their doc comments."
---

# contexts/task-management/domain/task

## Variables

### LOCK\_DURATION\_MS

```ts
const LOCK_DURATION_MS: number;
```

How long a lock holds (overdue and manual locks).

## Functions

### buildTree()

```ts
function buildTree<T>(allTasks, taskId): TaskTreeNode<T> | undefined;
```

The task with its subtasks nested below it, from a flat list.

#### Type Parameters

| Type Parameter |
| ------ |
| <a id="type-parameter-t"></a> `T` *extends* `TaskState` |

#### Parameters

| Parameter | Type |
| ------ | ------ |
| `allTasks` | `T`[] |
| `taskId` | `number` |

#### Returns

`TaskTreeNode`\<`T`\> \| `undefined`

***

### calendarDaysUntil()

```ts
function calendarDaysUntil(deadline, now?): number;
```

Whole calendar days from today to the deadline (0 today), the same count
as the deadline mail (review M23).

#### Parameters

| Parameter | Type |
| ------ | ------ |
| `deadline` | `Date` |
| `now?` | `Date` |

#### Returns

`number`

***

### changedTaskFields()

```ts
function changedTaskFields(stored, input): string[];
```

The fields an update really changes (#174 SR5): the task form sends the
whole task, so a field sent with the value it has is no change. Tags and
rules count as changed whenever they are sent.

#### Parameters

| Parameter | Type |
| ------ | ------ |
| `stored` | `Record`\<`string`, `unknown`\> |
| `input` | `Record`\<`string`, `unknown`\> |

#### Returns

`string`[]

***

### findRootId()

```ts
function findRootId(taskId, parentOf): Promise<number>;
```

The id of the top-level task (the project, decision Q2) above `taskId`.

#### Parameters

| Parameter | Type |
| ------ | ------ |
| `taskId` | `number` |
| `parentOf` | (`taskId`) => `Promise`\<`ParentLink` \| `null`\> |

#### Returns

`Promise`\<`number`\>

***

### involvedUsers()

```ts
function involvedUsers(task, memberIds): number[];
```

Everyone involved in a task (T44, T107): its creator, its assignee and its
members, each once.

#### Parameters

| Parameter | Type |
| ------ | ------ |
| `task` | \{ `assigned_to?`: `number` \| `null`; `created_by`: `number`; \} |
| `task.assigned_to?` | `number` \| `null` |
| `task.created_by` | `number` |
| `memberIds` | (`number` \| `null`)[] |

#### Returns

`number`[]

***

### isCompletionWithoutFullProgress()

```ts
function isCompletionWithoutFullProgress(status, progress): boolean;
```

T100: a task is COMPLETED only at 100 % progress.

#### Parameters

| Parameter | Type |
| ------ | ------ |
| `status` | `string` \| `null` \| `undefined` |
| `progress` | `number` \| `null` \| `undefined` |

#### Returns

`boolean`

***

### isOwnParent()

```ts
function isOwnParent(taskId, parentTaskId): boolean;
```

Whether a task would become its own parent.

#### Parameters

| Parameter | Type |
| ------ | ------ |
| `taskId` | `number` |
| `parentTaskId` | `number` |

#### Returns

`boolean`

***

### mayChangeLockedTask()

```ts
function mayChangeLockedTask(task, userId): boolean;
```

A locked task can only be changed by its creator.

#### Parameters

| Parameter | Type |
| ------ | ------ |
| `task` | `TaskState` |
| `userId` | `number` \| `undefined` |

#### Returns

`boolean`

***

### mayLock()

```ts
function mayLock(task, userId): boolean;
```

Only the creator locks or unlocks a task by hand.

#### Parameters

| Parameter | Type |
| ------ | ------ |
| `task` | `TaskState` |
| `userId` | `number` |

#### Returns

`boolean`

***

### normalizeTags()

```ts
function normalizeTags(names): string[];
```

Tag names (T59, decision Q8e): trimmed, single spaces, lowercase, unique,
so "Mathe" and "mathe " are one tag.

#### Parameters

| Parameter | Type |
| ------ | ------ |
| `names` | `string`[] |

#### Returns

`string`[]

***

### wouldCreateCycle()

```ts
function wouldCreateCycle(
   taskId, 
   parentTaskId, 
   parentOf
): Promise<boolean>;
```

Whether making `parentTaskId` the parent of `taskId` would create a cycle:
walks up from the new parent through `parentOf` until the root.

#### Parameters

| Parameter | Type |
| ------ | ------ |
| `taskId` | `number` |
| `parentTaskId` | `number` |
| `parentOf` | (`taskId`) => `Promise`\<`ParentLink` \| `null`\> |

#### Returns

`Promise`\<`boolean`\>
