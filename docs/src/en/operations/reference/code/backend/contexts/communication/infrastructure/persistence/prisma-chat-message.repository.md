---
description: "contexts/communication/infrastructure/persistence/prisma-chat-message.repository in EffSync's backend code: its exports and their doc comments."
---

# contexts/communication/infrastructure/persistence/prisma-chat-message.repository

## Classes

### PrismaChatMessageRepository

Chat messages on Prisma: the queries ChatMessagesService made before M20.

#### Extends

- [`ChatMessageRepository`](../../application/ports/chat-message.repository.md#abstract-chatmessagerepository)

#### Constructors

##### Constructor

```ts
new PrismaChatMessageRepository(unitOfWork): PrismaChatMessageRepository;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `unitOfWork` | [`PrismaUnitOfWork`](../../../../shared/infrastructure/prisma/prisma-unit-of-work.md#prismaunitofwork) |

###### Returns

[`PrismaChatMessageRepository`](#prismachatmessagerepository)

###### Overrides

[`ChatMessageRepository`](../../application/ports/chat-message.repository.md#abstract-chatmessagerepository).[`constructor`](../../application/ports/chat-message.repository.md#constructor)

#### Methods

##### countActiveMemberships()

```ts
countActiveMemberships(roomId, userId): PrismaPromise<number>;
```

How many current memberships the user has in the room: 0 means not a
member.

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `roomId` | `number` |
| `userId` | `number` |

###### Returns

`PrismaPromise`\<`number`\>

###### Overrides

[`ChatMessageRepository`](../../application/ports/chat-message.repository.md#abstract-chatmessagerepository).[`countActiveMemberships`](../../application/ports/chat-message.repository.md#countactivememberships)

##### create()

```ts
create(message): Prisma__chat_messagesClient<{
}, never, DefaultArgs, PrismaClientOptions>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `message` | \{ `file_path?`: `string` \| `null`; `message`: `string`; `room_id`: `number`; `user_id`: `number`; \} |
| `message.file_path?` | `string` \| `null` |
| `message.message` | `string` |
| `message.room_id` | `number` |
| `message.user_id` | `number` |

###### Returns

`Prisma__chat_messagesClient`\<\{
\}, `never`, `DefaultArgs`, `PrismaClientOptions`\>

###### Overrides

[`ChatMessageRepository`](../../application/ports/chat-message.repository.md#abstract-chatmessagerepository).[`create`](../../application/ports/chat-message.repository.md#create)

##### delete()

```ts
delete(messageId): Prisma__chat_messagesClient<{
}, never, DefaultArgs, PrismaClientOptions>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `messageId` | `number` |

###### Returns

`Prisma__chat_messagesClient`\<\{
\}, `never`, `DefaultArgs`, `PrismaClientOptions`\>

###### Overrides

[`ChatMessageRepository`](../../application/ports/chat-message.repository.md#abstract-chatmessagerepository).[`delete`](../../application/ports/chat-message.repository.md#delete)

##### findActiveMemberIds()

```ts
findActiveMemberIds(roomId): Promise<number[]>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `roomId` | `number` |

###### Returns

`Promise`\<`number`[]\>

###### Overrides

[`ChatMessageRepository`](../../application/ports/chat-message.repository.md#abstract-chatmessagerepository).[`findActiveMemberIds`](../../application/ports/chat-message.repository.md#findactivememberids)

##### findActiveMembership()

```ts
findActiveMembership(roomId, userId): Prisma__chat_room_usersClient<
  | {
}
| null, null, DefaultArgs, PrismaClientOptions>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `roomId` | `number` |
| `userId` | `number` |

###### Returns

`Prisma__chat_room_usersClient`\<
  \| \{
\}
  \| `null`, `null`, `DefaultArgs`, `PrismaClientOptions`\>

###### Overrides

[`ChatMessageRepository`](../../application/ports/chat-message.repository.md#abstract-chatmessagerepository).[`findActiveMembership`](../../application/ports/chat-message.repository.md#findactivemembership)

##### findById()

```ts
findById(messageId): Prisma__chat_messagesClient<
  | {
}
| null, null, DefaultArgs, PrismaClientOptions>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `messageId` | `number` |

###### Returns

`Prisma__chat_messagesClient`\<
  \| \{
\}
  \| `null`, `null`, `DefaultArgs`, `PrismaClientOptions`\>

###### Overrides

[`ChatMessageRepository`](../../application/ports/chat-message.repository.md#abstract-chatmessagerepository).[`findById`](../../application/ports/chat-message.repository.md#findbyid)

##### findByRoom()

```ts
findByRoom(roomId): PrismaPromise<(object & object)[]>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `roomId` | `number` |

###### Returns

`PrismaPromise`\<(`object` & `object`)[]\>

###### Overrides

[`ChatMessageRepository`](../../application/ports/chat-message.repository.md#abstract-chatmessagerepository).[`findByRoom`](../../application/ports/chat-message.repository.md#findbyroom)

##### findSender()

```ts
findSender(userId): Prisma__usersClient<
  | {
  firstname: string;
  lastname: string;
  username: string;
}
| null, null, DefaultArgs, PrismaClientOptions>;
```

The sender's name (identity data read the same way as before M20).

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `userId` | `number` |

###### Returns

`Prisma__usersClient`\<
  \| \{
  `firstname`: `string`;
  `lastname`: `string`;
  `username`: `string`;
\}
  \| `null`, `null`, `DefaultArgs`, `PrismaClientOptions`\>

###### Overrides

[`ChatMessageRepository`](../../application/ports/chat-message.repository.md#abstract-chatmessagerepository).[`findSender`](../../application/ports/chat-message.repository.md#findsender)

##### roomExists()

```ts
roomExists(roomId): Promise<boolean>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `roomId` | `number` |

###### Returns

`Promise`\<`boolean`\>

###### Overrides

[`ChatMessageRepository`](../../application/ports/chat-message.repository.md#abstract-chatmessagerepository).[`roomExists`](../../application/ports/chat-message.repository.md#roomexists)

##### update()

```ts
update(messageId, message): Prisma__chat_messagesClient<{
}, never, DefaultArgs, PrismaClientOptions>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `messageId` | `number` |
| `message` | `string` |

###### Returns

`Prisma__chat_messagesClient`\<\{
\}, `never`, `DefaultArgs`, `PrismaClientOptions`\>

###### Overrides

[`ChatMessageRepository`](../../application/ports/chat-message.repository.md#abstract-chatmessagerepository).[`update`](../../application/ports/chat-message.repository.md#update)
