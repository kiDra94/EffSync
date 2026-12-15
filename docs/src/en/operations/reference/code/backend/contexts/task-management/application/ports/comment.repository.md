---
description: "contexts/task-management/application/ports/comment.repository in EffSync's backend code: its exports and their doc comments."
---

# contexts/task-management/application/ports/comment.repository

## Classes

### `abstract` CommentRepository

Discussion comments on a task (port; the `comments` table, decision Q16).

#### Extended by

- [`PrismaCommentRepository`](../../infrastructure/persistence/prisma-comment.repository.md#prismacommentrepository)

#### Constructors

##### Constructor

```ts
new CommentRepository(): CommentRepository;
```

###### Returns

[`CommentRepository`](#abstract-commentrepository)

#### Methods

##### create()

```ts
abstract create(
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

##### delete()

```ts
abstract delete(commentId): Promise<void>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `commentId` | `number` |

###### Returns

`Promise`\<`void`\>

##### findForTask()

```ts
abstract findForTask(taskId): Promise<(object & object)[]>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `taskId` | `number` |

###### Returns

`Promise`\<(`object` & `object`)[]\>

##### findMailRecipients()

```ts
abstract findMailRecipients(userIds): Promise<object[]>;
```

The addresses for the comment mail (#161).

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `userIds` | `number`[] |

###### Returns

`Promise`\<`object`[]\>

##### findMentionedUser()

```ts
abstract findMentionedUser(username): Promise<
  | {
  email: string;
  user_id: number;
}
| null>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `username` | `string` |

###### Returns

`Promise`\<
  \| \{
  `email`: `string`;
  `user_id`: `number`;
\}
  \| `null`\>

##### findOne()

```ts
abstract findOne(commentId): Promise<
  | {
}
| null>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `commentId` | `number` |

###### Returns

`Promise`\<
  \| \{
\}
  \| `null`\>

##### findTask()

```ts
abstract findTask(taskId): Promise<CommentedTask | null>;
```

The commented task with the people it involves (#161); null without it.

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `taskId` | `number` |

###### Returns

`Promise`\<[`CommentedTask`](#commentedtask) \| `null`\>

##### findUsername()

```ts
abstract findUsername(userId): Promise<string | null>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `userId` | `number` |

###### Returns

`Promise`\<`string` \| `null`\>

##### update()

```ts
abstract update(commentId, content): Promise<object & object>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `commentId` | `number` |
| `content` | `string` |

###### Returns

`Promise`\<`object` & `object`\>

##### wantsMentionMail()

```ts
abstract wantsMentionMail(userId): Promise<boolean>;
```

Whether the user wants a mail when mentioned; yes unless they switched
it off.

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `userId` | `number` |

###### Returns

`Promise`\<`boolean`\>

## Interfaces

### CommentedTask

The task of a comment, with the people its comment mails go to.

#### Properties

| Property | Type |
| ------ | ------ |
| <a id="property-assigned-to"></a> `assigned_to` | `number` \| `null` |
| <a id="property-created-by"></a> `created_by` | `number` |
| <a id="property-task-id"></a> `task_id` | `number` |
| <a id="property-title"></a> `title` | `string` \| `null` |
