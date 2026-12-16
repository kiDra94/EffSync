---
description: "contexts/communication/application/ports/chat-message.repository in EffSync's backend code: its exports and their doc comments."
---

# contexts/communication/application/ports/chat-message.repository

## Classes

### `abstract` ChatMessageRepository

Chat messages (port); the queries ChatMessagesService made before M20.

#### Extended by

- [`PrismaChatMessageRepository`](../../infrastructure/persistence/prisma-chat-message.repository.md#prismachatmessagerepository)

#### Constructors

##### Constructor

```ts
new ChatMessageRepository(): ChatMessageRepository;
```

###### Returns

[`ChatMessageRepository`](#abstract-chatmessagerepository)

#### Methods

##### countActiveMemberships()

```ts
abstract countActiveMemberships(roomId, userId): Promise<number>;
```

How many current memberships the user has in the room: 0 means not a
member.

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `roomId` | `number` |
| `userId` | `number` |

###### Returns

`Promise`\<`number`\>

##### create()

```ts
abstract create(message): Promise<{
}>;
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

`Promise`\<\{
\}\>

##### delete()

```ts
abstract delete(messageId): Promise<{
}>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `messageId` | `number` |

###### Returns

`Promise`\<\{
\}\>

##### findActiveMemberIds()

```ts
abstract findActiveMemberIds(roomId): Promise<number[]>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `roomId` | `number` |

###### Returns

`Promise`\<`number`[]\>

##### findActiveMembership()

```ts
abstract findActiveMembership(roomId, userId): Promise<
  | {
}
| null>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `roomId` | `number` |
| `userId` | `number` |

###### Returns

`Promise`\<
  \| \{
\}
  \| `null`\>

##### findById()

```ts
abstract findById(messageId): Promise<
  | {
}
| null>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `messageId` | `number` |

###### Returns

`Promise`\<
  \| \{
\}
  \| `null`\>

##### findByRoom()

```ts
abstract findByRoom(roomId): Promise<(object & object)[]>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `roomId` | `number` |

###### Returns

`Promise`\<(`object` & `object`)[]\>

##### findSender()

```ts
abstract findSender(userId): Promise<Sender | null>;
```

The sender's name (identity data read the same way as before M20).

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `userId` | `number` |

###### Returns

`Promise`\<[`Sender`](../../domain/chat-notification.md#sender) \| `null`\>

##### roomExists()

```ts
abstract roomExists(roomId): Promise<boolean>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `roomId` | `number` |

###### Returns

`Promise`\<`boolean`\>

##### update()

```ts
abstract update(messageId, message): Promise<{
}>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `messageId` | `number` |
| `message` | `string` |

###### Returns

`Promise`\<\{
\}\>
