---
description: "utils/tasks in EffSync's frontend code: its exports and their doc comments."
---

# utils/tasks

## Functions

### isLocked()

```ts
function isLocked(task): boolean;
```

Locked by the server (overdue, manual) or a graded submission (TaskLockNotice).

#### Parameters

| Parameter | Type |
| ------ | ------ |
| `task` | `any` |

#### Returns

`boolean`

***

### isMine()

```ts
function isMine(task, userId): any;
```

A task of mine: I created it, it is assigned to me or I am a member
(#147 FE16: the calendar's "only my tasks", decision K15).

#### Parameters

| Parameter | Type |
| ------ | ------ |
| `task` | `any` |
| `userId` | `any` |

#### Returns

`any`

***

### isPrivate()

```ts
function isPrivate(task, userId): any;
```

Decision K4: there is no private flag; a task is private when I created it,
nobody else is assigned and it has no other members (a personal to-do).

#### Parameters

| Parameter | Type |
| ------ | ------ |
| `task` | `any` |
| `userId` | `any` |

#### Returns

`any`

***

### subtaskSummary()

```ts
function subtaskSummary(task, tasks): 
  | {
  done: any;
  total: any;
}
  | null;
```

The done and all subtasks of a task among the tasks; null without subtasks.

#### Parameters

| Parameter | Type |
| ------ | ------ |
| `task` | `any` |
| `tasks` | `any` |

#### Returns

  \| \{
  `done`: `any`;
  `total`: `any`;
\}
  \| `null`

***

### taskRights()

```ts
function taskRights(
   task, 
   userId, 
   role, 
   tasks?
): object;
```

#147 FE9 review: what a user may do with a task, the same on the board's
menu, in the list, the detail panel and the calendar. #174 SR5 (decision
S1), the server's rule over the task and the tasks above it (`tasks`):
- plan (deadline, assignee, parent): the creator, a creator above, Admin
  and Superuser;
- edit (the form, priority, rule): they and members with W;
- status (and progress): they, the assignee and every member;
nothing while the task is locked. Delete: the creator or an admin; save
as a template: teachers and the creator.

#### Parameters

| Parameter | Type | Default value |
| ------ | ------ | ------ |
| `task` | `any` | `undefined` |
| `userId` | `any` | `undefined` |
| `role` | `any` | `undefined` |
| `tasks?` | `any`[] | `[]` |

#### Returns

`object`

| Name | Type |
| ------ | ------ |
| `delete` | `boolean` |
| `edit` | `boolean` |
| `plan` | `boolean` |
| `status` | `boolean` |
| `template` | `boolean` |
