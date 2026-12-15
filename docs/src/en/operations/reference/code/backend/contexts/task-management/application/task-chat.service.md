---
description: "contexts/task-management/application/task-chat.service in EffSync's backend code: its exports and their doc comments."
---

# contexts/task-management/application/task-chat.service

## Classes

### TaskChatService

The task side of a task chat (T29, M21): only someone who sees the task
(decision B3) gets its chat; its people are the chat's members.

#### Constructors

##### Constructor

```ts
new TaskChatService(tasks, visibility): TaskChatService;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `tasks` | [`TaskRepository`](ports/task.repository.md#abstract-taskrepository) |
| `visibility` | [`TaskVisibilityService`](task-visibility.service.md#taskvisibilityservice) |

###### Returns

[`TaskChatService`](#taskchatservice)

#### Methods

##### forChat()

```ts
forChat(taskId, userId): Promise<TaskChatInfo | null>;
```

null if the task doesn't exist or the user doesn't see it.

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `taskId` | `number` |
| `userId` | `number` |

###### Returns

`Promise`\<`TaskChatInfo` \| `null`\>
