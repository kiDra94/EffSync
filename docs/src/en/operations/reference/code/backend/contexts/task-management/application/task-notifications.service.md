---
description: "contexts/task-management/application/task-notifications.service in EffSync's backend code: its exports and their doc comments."
---

# contexts/task-management/application/task-notifications.service

## Classes

### TaskNotificationsService

Notifications about a task (T44, T72, M16), through the notifications
context's port. Sent after the use case committed; a failed notification
is logged and doesn't undo the change. The actor and the ghost user get
none.

#### Constructors

##### Constructor

```ts
new TaskNotificationsService(notifier, tasks): TaskNotificationsService;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `notifier` | [`Notifier`](../../notifications/application/notifier.md#abstract-notifier) |
| `tasks` | [`TaskRepository`](ports/task.repository.md#abstract-taskrepository) |

###### Returns

[`TaskNotificationsService`](#tasknotificationsservice)

#### Methods

##### memberAdded()

```ts
memberAdded(
   task, 
   userId, 
   actorId
): Promise<void>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `task` | `NotifiedTask` |
| `userId` | `number` |
| `actorId` | `number` |

###### Returns

`Promise`\<`void`\>

##### memberRemoved()

```ts
memberRemoved(
   task, 
   userId, 
   actorId
): Promise<void>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `task` | `NotifiedTask` |
| `userId` | `number` |
| `actorId` | `number` |

###### Returns

`Promise`\<`void`\>

##### statusChanged()

```ts
statusChanged(task, actorId): Promise<void>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `task` | `NotifiedTask` |
| `actorId` | `number` \| `undefined` |

###### Returns

`Promise`\<`void`\>

##### taskAssigned()

```ts
taskAssigned(task, actorId): Promise<void>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `task` | `NotifiedTask` |
| `actorId` | `number` |

###### Returns

`Promise`\<`void`\>
