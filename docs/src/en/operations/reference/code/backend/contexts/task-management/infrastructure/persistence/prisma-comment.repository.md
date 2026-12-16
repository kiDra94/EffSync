---
description: "contexts/task-management/infrastructure/persistence/prisma-comment.repository in EffSync's backend code: its exports and their doc comments."
---

# contexts/task-management/infrastructure/persistence/prisma-comment.repository

## Classes

### PrismaCommentRepository

Discussion comments on Prisma (`comments`, decision Q16).

#### Extends

- [`CommentRepository`](../../application/ports/comment.repository.md#abstract-commentrepository)

#### Constructors

##### Constructor

```ts
new PrismaCommentRepository(unitOfWork): PrismaCommentRepository;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `unitOfWork` | [`PrismaUnitOfWork`](../../../../shared/infrastructure/prisma/prisma-unit-of-work.md#prismaunitofwork) |

###### Returns

[`PrismaCommentRepository`](#prismacommentrepository)

###### Overrides

[`CommentRepository`](../../application/ports/comment.repository.md#abstract-commentrepository).[`constructor`](../../application/ports/comment.repository.md#constructor)

#### Methods

##### create()

```ts
create(
   taskId, 
   userId, 
   content
): Prisma__commentsClient<object & object, never, DefaultArgs, PrismaClientOptions>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `taskId` | `number` |
| `userId` | `number` |
| `content` | `string` |

###### Returns

`Prisma__commentsClient`\<`object` & `object`, `never`, `DefaultArgs`, `PrismaClientOptions`\>

###### Overrides

[`CommentRepository`](../../application/ports/comment.repository.md#abstract-commentrepository).[`create`](../../application/ports/comment.repository.md#create)

##### delete()

```ts
delete(commentId): Promise<void>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `commentId` | `number` |

###### Returns

`Promise`\<`void`\>

###### Overrides

[`CommentRepository`](../../application/ports/comment.repository.md#abstract-commentrepository).[`delete`](../../application/ports/comment.repository.md#delete)

##### findForTask()

```ts
findForTask(taskId): PrismaPromise<(object & object)[]>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `taskId` | `number` |

###### Returns

`PrismaPromise`\<(`object` & `object`)[]\>

###### Overrides

[`CommentRepository`](../../application/ports/comment.repository.md#abstract-commentrepository).[`findForTask`](../../application/ports/comment.repository.md#findfortask)

##### findMailRecipients()

```ts
findMailRecipients(userIds): PrismaPromise<object[]>;
```

The addresses for the comment mail (#161).

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `userIds` | `number`[] |

###### Returns

`PrismaPromise`\<`object`[]\>

###### Overrides

[`CommentRepository`](../../application/ports/comment.repository.md#abstract-commentrepository).[`findMailRecipients`](../../application/ports/comment.repository.md#findmailrecipients)

##### findMentionedUser()

```ts
findMentionedUser(username): Prisma__usersClient<
  | {
  email: string;
  user_id: number;
}
| null, null, DefaultArgs, PrismaClientOptions>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `username` | `string` |

###### Returns

`Prisma__usersClient`\<
  \| \{
  `email`: `string`;
  `user_id`: `number`;
\}
  \| `null`, `null`, `DefaultArgs`, `PrismaClientOptions`\>

###### Overrides

[`CommentRepository`](../../application/ports/comment.repository.md#abstract-commentrepository).[`findMentionedUser`](../../application/ports/comment.repository.md#findmentioneduser)

##### findOne()

```ts
findOne(commentId): Prisma__commentsClient<
  | {
}
| null, null, DefaultArgs, PrismaClientOptions>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `commentId` | `number` |

###### Returns

`Prisma__commentsClient`\<
  \| \{
\}
  \| `null`, `null`, `DefaultArgs`, `PrismaClientOptions`\>

###### Overrides

[`CommentRepository`](../../application/ports/comment.repository.md#abstract-commentrepository).[`findOne`](../../application/ports/comment.repository.md#findone)

##### findTask()

```ts
findTask(taskId): Prisma__tasksClient<
  | {
  assigned_to: number | null;
  created_by: number;
  task_id: number;
  title: string | null;
}
| null, null, DefaultArgs, PrismaClientOptions>;
```

The commented task with the people it involves (#161); null without it.

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `taskId` | `number` |

###### Returns

`Prisma__tasksClient`\<
  \| \{
  `assigned_to`: `number` \| `null`;
  `created_by`: `number`;
  `task_id`: `number`;
  `title`: `string` \| `null`;
\}
  \| `null`, `null`, `DefaultArgs`, `PrismaClientOptions`\>

###### Overrides

[`CommentRepository`](../../application/ports/comment.repository.md#abstract-commentrepository).[`findTask`](../../application/ports/comment.repository.md#findtask)

##### findUsername()

```ts
findUsername(userId): Promise<string | null>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `userId` | `number` |

###### Returns

`Promise`\<`string` \| `null`\>

###### Overrides

[`CommentRepository`](../../application/ports/comment.repository.md#abstract-commentrepository).[`findUsername`](../../application/ports/comment.repository.md#findusername)

##### update()

```ts
update(commentId, content): Prisma__commentsClient<object & object, never, DefaultArgs, PrismaClientOptions>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `commentId` | `number` |
| `content` | `string` |

###### Returns

`Prisma__commentsClient`\<`object` & `object`, `never`, `DefaultArgs`, `PrismaClientOptions`\>

###### Overrides

[`CommentRepository`](../../application/ports/comment.repository.md#abstract-commentrepository).[`update`](../../application/ports/comment.repository.md#update)

##### wantsMentionMail()

```ts
wantsMentionMail(userId): Promise<boolean>;
```

Whether the user wants a mail when mentioned; yes unless they switched
it off.

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `userId` | `number` |

###### Returns

`Promise`\<`boolean`\>

###### Overrides

[`CommentRepository`](../../application/ports/comment.repository.md#abstract-commentrepository).[`wantsMentionMail`](../../application/ports/comment.repository.md#wantsmentionmail)
