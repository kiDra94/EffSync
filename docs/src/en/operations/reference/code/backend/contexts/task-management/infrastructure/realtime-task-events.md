---
description: "contexts/task-management/infrastructure/realtime-task-events in EffSync's backend code: its exports and their doc comments."
---

# contexts/task-management/infrastructure/realtime-task-events

## Classes

### RealtimeTaskEvents

Task events to the browser through the shared realtime transport (M20).

#### Extends

- [`TaskRealtime`](../application/ports/task-realtime.md#abstract-taskrealtime)

#### Constructors

##### Constructor

```ts
new RealtimeTaskEvents(publisher): RealtimeTaskEvents;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `publisher` | [`RealtimePublisher`](../../../shared/application/realtime.md#abstract-realtimepublisher) |

###### Returns

[`RealtimeTaskEvents`](#realtimetaskevents)

###### Overrides

[`TaskRealtime`](../application/ports/task-realtime.md#abstract-taskrealtime).[`constructor`](../application/ports/task-realtime.md#constructor)

#### Methods

##### emitTaskLocked()

```ts
emitTaskLocked(
   userId, 
   taskId, 
   reason
): void;
```

Feature #27: a task was locked, e.g. at its deadline.

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `userId` | `number` |
| `taskId` | `number` |
| `reason` | `string` |

###### Returns

`void`

###### Overrides

[`TaskRealtime`](../application/ports/task-realtime.md#abstract-taskrealtime).[`emitTaskLocked`](../application/ports/task-realtime.md#emittasklocked)

##### emitTaskUpdated()

```ts
emitTaskUpdated(userId, task): void;
```

Tells the user's open pages that the task changed.

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `userId` | `number` |
| `task` | `unknown` |

###### Returns

`void`

###### Overrides

[`TaskRealtime`](../application/ports/task-realtime.md#abstract-taskrealtime).[`emitTaskUpdated`](../application/ports/task-realtime.md#emittaskupdated)
