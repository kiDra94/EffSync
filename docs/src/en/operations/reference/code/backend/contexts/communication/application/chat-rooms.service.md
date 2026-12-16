---
description: "contexts/communication/application/chat-rooms.service in EffSync's backend code: its exports and their doc comments."
---

# contexts/communication/application/chat-rooms.service

## Classes

### ChatRoomsService

Chat rooms and memberships (T02, T96, decision Q14).

#### Constructors

##### Constructor

```ts
new ChatRoomsService(
   rooms, 
   unitOfWork, 
   permissions, 
   taskChats, 
   classChats, 
   realtime, 
   notifier
): ChatRoomsService;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `rooms` | [`ChatRoomRepository`](ports/chat-room.repository.md#abstract-chatroomrepository) |
| `unitOfWork` | [`UnitOfWork`](../../../shared/application/unit-of-work.md#abstract-unitofwork) |
| `permissions` | [`PermissionsService`](../../identity-access/application/permissions.service.md#permissionsservice) |
| `taskChats` | [`TaskChatService`](../../task-management/application/task-chat.service.md#taskchatservice) |
| `classChats` | [`ClassChatService`](../../school-organization/application/class-chat.service.md#classchatservice) |
| `realtime` | [`ChatRealtime`](chat-realtime.md#chatrealtime) |
| `notifier` | [`Notifier`](../../notifications/application/notifier.md#abstract-notifier) |

###### Returns

[`ChatRoomsService`](#chatroomsservice)

#### Methods

##### assertIsCreator()

```ts
assertIsCreator(roomId, userId): Promise<void>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `roomId` | `number` |
| `userId` | `number` |

###### Returns

`Promise`\<`void`\>

##### assertIsMember()

```ts
assertIsMember(roomId, userId): Promise<void>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `roomId` | `number` |
| `userId` | `number` |

###### Returns

`Promise`\<`void`\>

##### createRoom()

```ts
createRoom(room, userId): Promise<{
}>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `room` | [`NewChatRoom`](ports/chat-records.md#newchatroom) |
| `userId` | `number` |

###### Returns

`Promise`\<\{
\}\>

##### deleteRoom()

```ts
deleteRoom(roomId, userId): Promise<{
}>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `roomId` | `number` |
| `userId` | `number` |

###### Returns

`Promise`\<\{
\}\>

##### findOne()

```ts
findOne(roomId): Promise<
  | {
}
| null>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `roomId` | `number` |

###### Returns

`Promise`\<
  \| \{
\}
  \| `null`\>

##### findRoomsByUser()

```ts
findRoomsByUser(userId): Promise<object[]>;
```

The user's rooms with their unread counts (#160, P5); the members' read
markers stay in direct chats only, so a group tells nobody who read what
(P3).

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `userId` | `number` |

###### Returns

`Promise`\<`object`[]\>

##### joinRoom()

```ts
joinRoom(roomId, userId): Promise<{
}>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `roomId` | `number` |
| `userId` | `number` |

###### Returns

`Promise`\<\{
\}\>

##### leaveRoom()

```ts
leaveRoom(roomId, userId): Promise<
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

##### markRead()

```ts
markRead(
   roomId, 
   userId, 
   upTo?
): Promise<{
  last_read_message_id: number | null;
  room_id: number;
}>;
```

#160 (P1, P3): the requester has read the room up to `upTo`, the newest
message their client showed (or the room's newest without it); a direct
chat's other member hears about it when the marker moved (RT1 review).

###### Parameters

| Parameter | Type | Default value |
| ------ | ------ | ------ |
| `roomId` | `number` | `undefined` |
| `userId` | `number` | `undefined` |
| `upTo?` | `number` \| `null` | `null` |

###### Returns

`Promise`\<\{
  `last_read_message_id`: `number` \| `null`;
  `room_id`: `number`;
\}\>

##### openClassChat()

```ts
openClassChat(classId, requesterId): Promise<{
}>;
```

The chat of a class (T29, decision D2): for its students and teachers.

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `classId` | `number` |
| `requesterId` | `number` |

###### Returns

`Promise`\<\{
\}\>

##### openDirect()

```ts
openDirect(requesterId, partnerId): Promise<{
}>;
```

The one DM of two users (T113, 07_…:267-269): the server builds the
hash from both IDs; a second request, from either side, gets the same
room, and both are (again) its members.

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `requesterId` | `number` |
| `partnerId` | `number` |

###### Returns

`Promise`\<\{
\}\>

##### openTaskChat()

```ts
openTaskChat(taskId, requesterId): Promise<{
}>;
```

The chat of a task (T29): for whoever sees the task; its people are members.

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `taskId` | `number` |
| `requesterId` | `number` |

###### Returns

`Promise`\<\{
\}\>

##### updateRoom()

```ts
updateRoom(roomId, __namedParameters): Promise<{
}>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `roomId` | `number` |
| `__namedParameters` | \{ `name?`: `string`; \} |
| `__namedParameters.name?` | `string` |

###### Returns

`Promise`\<\{
\}\>
