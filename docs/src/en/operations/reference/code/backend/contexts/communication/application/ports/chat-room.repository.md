---
description: "contexts/communication/application/ports/chat-room.repository in EffSync's backend code: its exports and their doc comments."
---

# contexts/communication/application/ports/chat-room.repository

## Classes

### `abstract` ChatRoomRepository

Chat rooms and their memberships (port; Prisma in infrastructure): the
queries ChatRoomsService made before M20 (decision G1). A membership is
active while `left_at` is null (T128).

#### Extended by

- [`PrismaChatRoomRepository`](../../infrastructure/persistence/prisma-chat-room.repository.md#prismachatroomrepository)

#### Constructors

##### Constructor

```ts
new ChatRoomRepository(): ChatRoomRepository;
```

###### Returns

[`ChatRoomRepository`](#abstract-chatroomrepository)

#### Methods

##### addMember()

```ts
abstract addMember(roomId, userId): Promise<{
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

##### addNewMembers()

```ts
abstract addNewMembers(roomId, userIds): Promise<number[]>;
```

Adds only users who never were members, so leaving or a removal
sticks; returns those added.

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `roomId` | `number` |
| `userIds` | `number`[] |

###### Returns

`Promise`\<`number`[]\>

##### create()

```ts
abstract create(room, creatorId): Promise<{
}>;
```

The room, with its creator as the first member.

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `room` | [`NewChatRoom`](chat-records.md#newchatroom) |
| `creatorId` | `number` |

###### Returns

`Promise`\<\{
\}\>

##### createDirect()

```ts
abstract createDirect(
   hash, 
   creatorId, 
   partnerId
): Promise<{
}>;
```

A private room with the hash and both users as members.

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `hash` | `string` |
| `creatorId` | `number` |
| `partnerId` | `number` |

###### Returns

`Promise`\<\{
\}\>

##### createLinked()

```ts
abstract createLinked(
   link, 
   name, 
   ownerId
): Promise<{
}>;
```

Creates the task's or class's chat, owned by the task's creator or the
class's head teacher.

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `link` | [`ChatLink`](chat-records.md#chatlink) |
| `name` | `string` |
| `ownerId` | `number` |

###### Returns

`Promise`\<\{
\}\>

##### delete()

```ts
abstract delete(roomId): Promise<{
}>;
```

Deletes the room with its memberships and messages.

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `roomId` | `number` |

###### Returns

`Promise`\<\{
\}\>

##### endMembership()

```ts
abstract endMembership(membership): Promise<{
}>;
```

Sets left_at: the user has left the room, and their messages stay.

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `membership` | \{ \} |

###### Returns

`Promise`\<\{
\}\>

##### ensureMembers()

```ts
abstract ensureMembers(roomId, userIds): Promise<number[]>;
```

Gives each user an active membership; returns those who got a new one.

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `roomId` | `number` |
| `userIds` | `number`[] |

###### Returns

`Promise`\<`number`[]\>

##### exists()

```ts
abstract exists(roomId): Promise<boolean>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `roomId` | `number` |

###### Returns

`Promise`\<`boolean`\>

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

##### findActiveOf()

```ts
abstract findActiveOf(userId): Promise<(object & object)[]>;
```

The user's active rooms, each with its newest message (#147 FE12, K10).

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `userId` | `number` |

###### Returns

`Promise`\<(`object` & `object`)[]\>

##### findActiveRoomIds()

```ts
abstract findActiveRoomIds(userId): Promise<number[]>;
```

The IDs of the user's active rooms (a socket's channels, M20).

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `userId` | `number` |

###### Returns

`Promise`\<`number`[]\>

##### findByHash()

```ts
abstract findByHash(hash): Promise<
  | {
}
| null>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `hash` | `string` |

###### Returns

`Promise`\<
  \| \{
\}
  \| `null`\>

##### findById()

```ts
abstract findById(roomId): Promise<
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

##### findCreator()

```ts
abstract findCreator(roomId): Promise<
  | {
  created_by: number | null;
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
  `created_by`: `number` \| `null`;
\}
  \| `null`\>

##### findLinked()

```ts
abstract findLinked(link): Promise<
  | {
}
| null>;
```

The task's or class's public chat, the oldest if there are several.

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `link` | [`ChatLink`](chat-records.md#chatlink) |

###### Returns

`Promise`\<
  \| \{
\}
  \| `null`\>

##### lockDirect()

```ts
abstract lockDirect(hash): Promise<void>;
```

Holds a transaction lock on the direct chat's hash, so two first
messages don't create two rooms.

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `hash` | `string` |

###### Returns

`Promise`\<`void`\>

##### lockLink()

```ts
abstract lockLink(link): Promise<void>;
```

Holds a transaction lock on the task or class, so two first calls don't
create two chats.

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `link` | [`ChatLink`](chat-records.md#chatlink) |

###### Returns

`Promise`\<`void`\>

##### markRead()

```ts
abstract markRead(
   roomId, 
   userId, 
   upTo
): Promise<
  | {
  after: number | null;
  before: number | null;
}
| null>;
```

#160 (P1): moves the active membership's marker to `upTo` (or the room's
newest message without it), at most the newest one and never backwards.
The marker before and after (null without messages), or null without an
active membership.

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `roomId` | `number` |
| `userId` | `number` |
| `upTo` | `number` \| `null` |

###### Returns

`Promise`\<
  \| \{
  `after`: `number` \| `null`;
  `before`: `number` \| `null`;
\}
  \| `null`\>

##### unreadCounts()

```ts
abstract unreadCounts(userId): Promise<Map<number, number>>;
```

#160 (P5): others' messages after the user's read marker, or after
joining without one, per active room; rooms with none are missing.

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `userId` | `number` |

###### Returns

`Promise`\<`Map`\<`number`, `number`\>\>

##### update()

```ts
abstract update(roomId, data): Promise<{
}>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `roomId` | `number` |
| `data` | \{ `name?`: `string`; \} |
| `data.name?` | `string` |

###### Returns

`Promise`\<\{
\}\>
