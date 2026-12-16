---
description: "contexts/task-management/application/comments.service in EffSync's backend code: its exports and their doc comments."
---

# contexts/task-management/application/comments.service

## Classes

### CommentsService

Discussion comments on a task (decision Q16: the `comments` table) with
the `@mention` mail (T09), and since #161 (F13) the comment notification
and the comment mail to the people the task involves.

#### Constructors

##### Constructor

```ts
new CommentsService(
   comments, 
   tasks, 
   mailer, 
   commentMailer, 
   notifier, 
   visibility
): CommentsService;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `comments` | [`CommentRepository`](ports/comment.repository.md#abstract-commentrepository) |
| `tasks` | [`TaskRepository`](ports/task.repository.md#abstract-taskrepository) |
| `mailer` | [`MentionMailer`](../../notifications/application/mention-mailer.md#abstract-mentionmailer) |
| `commentMailer` | [`CommentMailer`](../../notifications/application/comment-mailer.md#abstract-commentmailer) |
| `notifier` | [`Notifier`](../../notifications/application/notifier.md#abstract-notifier) |
| `visibility` | [`TaskVisibilityService`](task-visibility.service.md#taskvisibilityservice) |

###### Returns

[`CommentsService`](#commentsservice)

#### Methods

##### create()

```ts
create(
   taskId, 
   userId, 
   content
): Promise<object & object>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `taskId` | `number` |
| `userId` | `number` |
| `content` | `string` |

###### Returns

`Promise`\<`object` & `object`\>

##### remove()

```ts
remove(
   taskId, 
   commentId, 
   userId
): Promise<void>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `taskId` | `number` |
| `commentId` | `number` |
| `userId` | `number` |

###### Returns

`Promise`\<`void`\>

##### update()

```ts
update(
   taskId, 
   commentId, 
   userId, 
   content
): Promise<object & object>;
```

Only the author changes or deletes a comment.

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `taskId` | `number` |
| `commentId` | `number` |
| `userId` | `number` |
| `content` | `string` |

###### Returns

`Promise`\<`object` & `object`\>
