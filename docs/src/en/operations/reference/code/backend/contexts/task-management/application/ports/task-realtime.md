---
description: "contexts/task-management/application/ports/task-realtime in EffSync's backend code: its exports and their doc comments."
---

# contexts/task-management/application/ports/task-realtime

## Classes

### `abstract` TaskRealtime

Realtime events for tasks (port). RealtimeTaskEvents implements it on the
shared realtime transport (M20); the event names are the frontend's.

#### Extended by

- [`RealtimeTaskEvents`](../../infrastructure/realtime-task-events.md#realtimetaskevents)

#### Constructors

##### Constructor

```ts
new TaskRealtime(): TaskRealtime;
```

###### Returns

[`TaskRealtime`](#abstract-taskrealtime)

#### Methods

##### emitTaskLocked()

```ts
abstract emitTaskLocked(
   userId, 
   taskId, 
   reason
): void;
```

Tells the user's open pages that the task is locked, and why.

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `userId` | `number` |
| `taskId` | `number` |
| `reason` | `string` |

###### Returns

`void`

##### emitTaskUpdated()

```ts
abstract emitTaskUpdated(userId, task): void;
```

Tells the user's open pages that the task changed.

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `userId` | `number` |
| `task` | `unknown` |

###### Returns

`void`
