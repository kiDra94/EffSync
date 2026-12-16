---
description: "contexts/communication/presentation/chat-rooms.controller in EffSync's backend code: its exports and their doc comments."
---

# contexts/communication/presentation/chat-rooms.controller

## Classes

### ChatRoomsController

The routes of /api/chat-rooms: the user's rooms, direct, task and class
chats, members, and how far the user has read.

#### Constructors

##### Constructor

```ts
new ChatRoomsController(chatRoomsService, chatRealtime): ChatRoomsController;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `chatRoomsService` | [`ChatRoomsService`](../application/chat-rooms.service.md#chatroomsservice) |
| `chatRealtime` | [`ChatRealtime`](../application/chat-realtime.md#chatrealtime) |

###### Returns

[`ChatRoomsController`](#chatroomscontroller)

#### Methods

##### addMember()

```ts
addMember(
   roomId, 
   addChatMemberDto, 
   req
): Promise<{
}>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `roomId` | `number` |
| `addChatMemberDto` | [`AddChatMemberDto`](dto/add-chat-member.dto.md#addchatmemberdto) |
| `req` | [`AuthenticatedRequest`](../../identity-access/presentation/security/authenticated-request.md#authenticatedrequest) |

###### Returns

`Promise`\<\{
\}\>

##### create()

```ts
create(createChatRoomDto, req): Promise<{
}>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `createChatRoomDto` | [`CreateChatRoomDto`](dto/create-chat-room.dto.md#createchatroomdto) |
| `req` | [`AuthenticatedRequest`](../../identity-access/presentation/security/authenticated-request.md#authenticatedrequest) |

###### Returns

`Promise`\<\{
\}\>

##### deleteRoom()

```ts
deleteRoom(id, req): Promise<{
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

##### findOne()

```ts
findOne(id, req): Promise<
  | {
}
| null>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `id` | `number` |
| `req` | [`AuthenticatedRequest`](../../identity-access/presentation/security/authenticated-request.md#authenticatedrequest) |

###### Returns

`Promise`\<
  \| \{
\}
  \| `null`\>

##### findRoomsByUser()

```ts
findRoomsByUser(req): Promise<object[]>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `req` | [`AuthenticatedRequest`](../../identity-access/presentation/security/authenticated-request.md#authenticatedrequest) |

###### Returns

`Promise`\<`object`[]\>

##### markRead()

```ts
markRead(
   id, 
   dto, 
   req
): Promise<{
  last_read_message_id: number | null;
  room_id: number;
}>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `id` | `number` |
| `dto` | [`MarkReadDto`](dto/mark-read.dto.md#markreaddto) |
| `req` | [`AuthenticatedRequest`](../../identity-access/presentation/security/authenticated-request.md#authenticatedrequest) |

###### Returns

`Promise`\<\{
  `last_read_message_id`: `number` \| `null`;
  `room_id`: `number`;
\}\>

##### openClassChat()

```ts
openClassChat(classId, req): Promise<{
}>;
```

The class's chat, created on the first call (T29, decision D2, M21).

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `classId` | `number` |
| `req` | [`AuthenticatedRequest`](../../identity-access/presentation/security/authenticated-request.md#authenticatedrequest) |

###### Returns

`Promise`\<\{
\}\>

##### openDirect()

```ts
openDirect(dto, req): Promise<{
}>;
```

The one DM with this user, created on the first call (T113, M21).

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `dto` | [`OpenDirectChatDto`](dto/open-direct-chat.dto.md#opendirectchatdto) |
| `req` | [`AuthenticatedRequest`](../../identity-access/presentation/security/authenticated-request.md#authenticatedrequest) |

###### Returns

`Promise`\<\{
\}\>

##### openTaskChat()

```ts
openTaskChat(taskId, req): Promise<{
}>;
```

The task's chat, created on the first call (T29, M21).

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `taskId` | `number` |
| `req` | [`AuthenticatedRequest`](../../identity-access/presentation/security/authenticated-request.md#authenticatedrequest) |

###### Returns

`Promise`\<\{
\}\>

##### removeMember()

```ts
removeMember(
   roomId, 
   targetUserId, 
   req
): Promise<
  | {
}
| null>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `roomId` | `number` |
| `targetUserId` | `number` |
| `req` | [`AuthenticatedRequest`](../../identity-access/presentation/security/authenticated-request.md#authenticatedrequest) |

###### Returns

`Promise`\<
  \| \{
\}
  \| `null`\>

##### updateRoom()

```ts
updateRoom(
   id, 
   updateChatRoomDto, 
   req
): Promise<{
}>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `id` | `number` |
| `updateChatRoomDto` | [`UpdateChatRoomDto`](dto/update-chat-room.dto.md#updatechatroomdto) |
| `req` | [`AuthenticatedRequest`](../../identity-access/presentation/security/authenticated-request.md#authenticatedrequest) |

###### Returns

`Promise`\<\{
\}\>
