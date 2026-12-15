---
description: "contexts/communication/application/chat-messages.service in EffSync's backend code: its exports and their doc comments."
---

# contexts/communication/application/chat-messages.service

## Classes

### ChatMessagesService

Messages of a room: only its active members read and write (T96).

#### Constructors

##### Constructor

```ts
new ChatMessagesService(
   messages, 
   unitOfWork, 
   notifier, 
   attachments
): ChatMessagesService;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `messages` | [`ChatMessageRepository`](ports/chat-message.repository.md#abstract-chatmessagerepository) |
| `unitOfWork` | [`UnitOfWork`](../../../shared/application/unit-of-work.md#abstract-unitofwork) |
| `notifier` | [`Notifier`](../../notifications/application/notifier.md#abstract-notifier) |
| `attachments` | [`AttachmentAccess`](ports/attachment-access.md#abstract-attachmentaccess) |

###### Returns

[`ChatMessagesService`](#chatmessagesservice)

#### Methods

##### assertCanModify()

```ts
assertCanModify(messageId, userId): Promise<{
}>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `messageId` | `number` |
| `userId` | `number` |

###### Returns

`Promise`\<\{
\}\>

##### createMsg()

```ts
createMsg(input): Promise<{
}>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `input` | `NewChatMessage` |

###### Returns

`Promise`\<\{
\}\>

##### deleteMessage()

```ts
deleteMessage(messageId): Promise<{
}>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `messageId` | `number` |

###### Returns

`Promise`\<\{
\}\>

##### findByRoom()

```ts
findByRoom(roomId, userId): Promise<(object & object)[]>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `roomId` | `number` |
| `userId` | `number` |

###### Returns

`Promise`\<(`object` & `object`)[]\>

##### findOne()

```ts
findOne(id): Promise<
  | {
}
| null>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `id` | `number` |

###### Returns

`Promise`\<
  \| \{
\}
  \| `null`\>

##### updateMsg()

```ts
updateMsg(id, message): Promise<{
}>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `id` | `number` |
| `message` | `string` |

###### Returns

`Promise`\<\{
\}\>
