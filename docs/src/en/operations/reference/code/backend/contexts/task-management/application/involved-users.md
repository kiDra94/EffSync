---
description: "contexts/task-management/application/involved-users in EffSync's backend code: its exports and their doc comments."
---

# contexts/task-management/application/involved-users

## Functions

### involvedUsersOf()

```ts
function involvedUsersOf(tasks, task): Promise<number[]>;
```

The people to tell about a task (T44, T107): its creator, assignee and
members, without the ghost user. The one rule for realtime events and
notifications.

#### Parameters

| Parameter | Type |
| ------ | ------ |
| `tasks` | [`TaskRepository`](ports/task.repository.md#abstract-taskrepository) |
| `task` | \{ `assigned_to`: `number` \| `null`; `created_by`: `number`; `task_id`: `number`; \} |
| `task.assigned_to` | `number` \| `null` |
| `task.created_by` | `number` |
| `task.task_id` | `number` |

#### Returns

`Promise`\<`number`[]\>
