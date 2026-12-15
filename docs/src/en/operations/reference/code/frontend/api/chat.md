---
description: "api/chat in EffSync's frontend code: its exports and their doc comments."
---

# api/chat

## Functions

### addMember()

```ts
function addMember(roomId, userId): Promise<any>;
```

Adds a user to the room.

#### Parameters

| Parameter | Type |
| ------ | ------ |
| `roomId` | `any` |
| `userId` | `any` |

#### Returns

`Promise`\<`any`\>

***

### createRoom()

```ts
function createRoom(roomData): Promise<any>;
```

Creates a room of one's own.

#### Parameters

| Parameter | Type |
| ------ | ------ |
| `roomData` | `any` |

#### Returns

`Promise`\<`any`\>

***

### deleteMessage()

```ts
function deleteMessage(messageId): Promise<any>;
```

Deletes an own message.

#### Parameters

| Parameter | Type |
| ------ | ------ |
| `messageId` | `any` |

#### Returns

`Promise`\<`any`\>

***

### editMessage()

```ts
function editMessage(messageId, content): Promise<any>;
```

Changes the text of an own message.

#### Parameters

| Parameter | Type |
| ------ | ------ |
| `messageId` | `any` |
| `content` | `any` |

#### Returns

`Promise`\<`any`\>

***

### fetchAllUsers()

```ts
function fetchAllUsers(): Promise<any>;
```

The people the chat offers to write to.

#### Returns

`Promise`\<`any`\>

***

### fetchMessages()

```ts
function fetchMessages(roomId): Promise<any[]>;
```

A room's messages, normalized by message id.

#### Parameters

| Parameter | Type |
| ------ | ------ |
| `roomId` | `any` |

#### Returns

`Promise`\<`any`[]\>

***

### fetchRooms()

```ts
function fetchRooms(): Promise<any[]>;
```

The user's chat rooms, normalized by room id.

#### Returns

`Promise`\<`any`[]\>

***

### markRoomRead()

```ts
function markRoomRead(roomId, messageId): Promise<any>;
```

#160: the room read up to the newest message this client shows (P1); the
server caps it at the room's newest and never moves it back.

#### Parameters

| Parameter | Type |
| ------ | ------ |
| `roomId` | `any` |
| `messageId` | `any` |

#### Returns

`Promise`\<`any`\>

***

### openClassChat()

```ts
function openClassChat(classId): Promise<any>;
```

The class's chat; the server finds or creates it (T29, M21).

#### Parameters

| Parameter | Type |
| ------ | ------ |
| `classId` | `any` |

#### Returns

`Promise`\<`any`\>

***

### openDirectChat()

```ts
function openDirectChat(userId): Promise<any>;
```

The direct chat with this user; the server finds or creates it (T113, M21).

#### Parameters

| Parameter | Type |
| ------ | ------ |
| `userId` | `any` |

#### Returns

`Promise`\<`any`\>

***

### openTaskChat()

```ts
function openTaskChat(taskId): Promise<any>;
```

The task's chat; the server finds or creates it (T29, M21).

#### Parameters

| Parameter | Type |
| ------ | ------ |
| `taskId` | `any` |

#### Returns

`Promise`\<`any`\>

***

### sendMessageRest()

```ts
function sendMessageRest(
   roomId, 
   content, 
   filePath?
): Promise<any>;
```

#147 FE12 (decision K12): with an attachment, file_path is "document:\<id\>".

#### Parameters

| Parameter | Type | Default value |
| ------ | ------ | ------ |
| `roomId` | `any` | `undefined` |
| `content` | `any` | `undefined` |
| `filePath?` | `null` | `null` |

#### Returns

`Promise`\<`any`\>
