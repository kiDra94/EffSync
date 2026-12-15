---
description: "contexts/communication/presentation/chat-messages.controller in EffSync's backend code: its exports and their doc comments."
---

# contexts/communication/presentation/chat-messages.controller

## Classes

### ChatMessagesController

The routes of a chat room's messages: send, list, edit and delete; only the
room's members, and only one's own messages change.

#### Constructors

##### Constructor

```ts
new ChatMessagesController(chatMessagesService): ChatMessagesController;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `chatMessagesService` | [`ChatMessagesService`](../application/chat-messages.service.md#chatmessagesservice) |

###### Returns

[`ChatMessagesController`](#chatmessagescontroller)

#### Methods

##### create()

```ts
create(
   roomId, 
   body, 
   req
): Promise<{
}>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `roomId` | `number` |
| `body` | `Partial`\<[`CreateChatMessageDto`](dto/create-chat-message.dto.md#createchatmessagedto)\> & `object` |
| `req` | [`AuthenticatedRequest`](../../identity-access/presentation/security/authenticated-request.md#authenticatedrequest) |

###### Returns

`Promise`\<\{
\}\>

##### getMessages()

```ts
getMessages(roomId, req): Promise<(object & object)[]>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `roomId` | `number` |
| `req` | [`AuthenticatedRequest`](../../identity-access/presentation/security/authenticated-request.md#authenticatedrequest) |

###### Returns

`Promise`\<(`object` & `object`)[]\>

##### remove()

```ts
remove(id, req): Promise<{
}>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `id` | `number` |
| `req` | [`AuthenticatedRequest`](../../identity-access/presentation/security/authenticated-request.md#authenticatedrequest) |

###### Returns

`Promise`\<\{
\}\>

##### update()

```ts
update(
   id, 
   updateChatMessageDto, 
   req
): Promise<{
}>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `id` | `number` |
| `updateChatMessageDto` | [`UpdateChatMessageDto`](dto/update-chat-message.dto.md#updatechatmessagedto) |
| `req` | [`AuthenticatedRequest`](../../identity-access/presentation/security/authenticated-request.md#authenticatedrequest) |

###### Returns

`Promise`\<\{
\}\>
