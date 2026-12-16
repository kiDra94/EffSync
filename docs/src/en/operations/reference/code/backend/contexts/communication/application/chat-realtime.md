---
description: "contexts/communication/application/chat-realtime in EffSync's backend code: its exports and their doc comments."
---

# contexts/communication/application/chat-realtime

## Classes

### ChatRealtime

The chat rooms' realtime channels (M20): a connecting socket joins the
channels of the user's active rooms, and a removed member's sockets leave
the room's channel.

#### Implements

- [`RealtimeChannelSource`](../../../shared/application/realtime.md#realtimechannelsource)
- `OnModuleInit`

#### Constructors

##### Constructor

```ts
new ChatRealtime(
   rooms, 
   registry, 
   publisher
): ChatRealtime;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `rooms` | [`ChatRoomRepository`](ports/chat-room.repository.md#abstract-chatroomrepository) |
| `registry` | [`RealtimeChannelRegistry`](../../../shared/application/realtime.md#realtimechannelregistry) |
| `publisher` | [`RealtimePublisher`](../../../shared/application/realtime.md#abstract-realtimepublisher) |

###### Returns

[`ChatRealtime`](#chatrealtime)

#### Methods

##### announceRead()

```ts
announceRead(
   roomId, 
   userId, 
   messageId
): void;
```

#160 (P3): a direct chat's member has read up to `messageId`; the other
member's "Gelesen" follows it. Groups are never told.

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `roomId` | `number` |
| `userId` | `number` |
| `messageId` | `number` |

###### Returns

`void`

##### channelsFor()

```ts
channelsFor(userId): Promise<string[]>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `userId` | `number` |

###### Returns

`Promise`\<`string`[]\>

###### Implementation of

[`RealtimeChannelSource`](../../../shared/application/realtime.md#realtimechannelsource).[`channelsFor`](../../../shared/application/realtime.md#channelsfor-1)

##### onModuleInit()

```ts
onModuleInit(): void;
```

###### Returns

`void`

###### Implementation of

`OnModuleInit.onModuleInit`

##### subscribeUsersToRoom()

```ts
subscribeUsersToRoom(userIds, roomId): void;
```

Added members get the room's live messages and a "room:new" (M21).

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `userIds` | `number`[] |
| `roomId` | `number` |

###### Returns

`void`

##### unsubscribeUserFromRoom()

```ts
unsubscribeUserFromRoom(userId, roomId): void;
```

The removed user stops receiving the room's live messages.

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `userId` | `number` |
| `roomId` | `number` |

###### Returns

`void`
