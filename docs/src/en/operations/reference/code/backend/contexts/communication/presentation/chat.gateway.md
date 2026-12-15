---
description: "contexts/communication/presentation/chat.gateway in EffSync's backend code: its exports and their doc comments."
---

# contexts/communication/presentation/chat.gateway

## Classes

### ChatGateway

The chat's socket events (M20, until then in modules/websocket). The
connection, its token check and the channel joins are the shared
realtime transport's; this gateway shares its server.

#### Constructors

##### Constructor

```ts
new ChatGateway(chatRoomsService, chatMessagesService): ChatGateway;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `chatRoomsService` | [`ChatRoomsService`](../application/chat-rooms.service.md#chatroomsservice) |
| `chatMessagesService` | [`ChatMessagesService`](../application/chat-messages.service.md#chatmessagesservice) |

###### Returns

[`ChatGateway`](#chatgateway)

#### Properties

| Property | Type |
| ------ | ------ |
| <a id="property-server"></a> `server` | `Server` |

#### Methods

##### handleChatDeleteMsg()

```ts
handleChatDeleteMsg(client, payload): Promise<void>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `client` | `Socket` |
| `payload` | \{ `messageId`: `number`; \} |
| `payload.messageId` | `number` |

###### Returns

`Promise`\<`void`\>

##### handleChatEditMsg()

```ts
handleChatEditMsg(client, payload): Promise<void>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `client` | `Socket` |
| `payload` | \{ `message`: `string`; `messageId`: `number`; \} |
| `payload.message` | `string` |
| `payload.messageId` | `number` |

###### Returns

`Promise`\<`void`\>

##### handleChatSendMsg()

```ts
handleChatSendMsg(client, payload): Promise<
  | {
  message?: undefined;
  message_id: number;
  ok: boolean;
}
  | {
  message: string;
  message_id?: undefined;
  ok: boolean;
}>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `client` | `Socket` |
| `payload` | \{ `file_path?`: `string`; `message`: `string`; `roomId`: `number`; \} |
| `payload.file_path?` | `string` |
| `payload.message` | `string` |
| `payload.roomId` | `number` |

###### Returns

`Promise`\<
  \| \{
  `message?`: `undefined`;
  `message_id`: `number`;
  `ok`: `boolean`;
\}
  \| \{
  `message`: `string`;
  `message_id?`: `undefined`;
  `ok`: `boolean`;
\}\>

##### handleChatTyping()

```ts
handleChatTyping(client, data): void;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `client` | `Socket` |
| `data` | \{ `roomId`: `number`; \} |
| `data.roomId` | `number` |

###### Returns

`void`

##### handleDeleteRoom()

```ts
handleDeleteRoom(client, payload): Promise<void>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `client` | `Socket` |
| `payload` | \{ `roomId`: `number`; \} |
| `payload.roomId` | `number` |

###### Returns

`Promise`\<`void`\>

##### handleJoinRoom()

```ts
handleJoinRoom(client, roomId): Promise<void>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `client` | `Socket` |
| `roomId` | `number` |

###### Returns

`Promise`\<`void`\>

##### handleLeaveRoom()

```ts
handleLeaveRoom(client, roomId): void;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `client` | `Socket` |
| `roomId` | `number` |

###### Returns

`void`

##### handleRoomInvite()

```ts
handleRoomInvite(client, payload): Promise<void>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `client` | `Socket` |
| `payload` | \{ `roomId`: `number`; `userId`: `number`; \} |
| `payload.roomId` | `number` |
| `payload.userId` | `number` |

###### Returns

`Promise`\<`void`\>
