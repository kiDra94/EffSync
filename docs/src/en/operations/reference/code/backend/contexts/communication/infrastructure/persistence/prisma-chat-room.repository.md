---
description: "contexts/communication/infrastructure/persistence/prisma-chat-room.repository in EffSync's backend code: its exports and their doc comments."
---

# contexts/communication/infrastructure/persistence/prisma-chat-room.repository

## Classes

### PrismaChatRoomRepository

Chat rooms on Prisma: the queries ChatRoomsService made before M20.

#### Extends

- [`ChatRoomRepository`](../../application/ports/chat-room.repository.md#abstract-chatroomrepository)

#### Constructors

##### Constructor

```ts
new PrismaChatRoomRepository(unitOfWork): PrismaChatRoomRepository;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `unitOfWork` | [`PrismaUnitOfWork`](../../../../shared/infrastructure/prisma/prisma-unit-of-work.md#prismaunitofwork) |

###### Returns

[`PrismaChatRoomRepository`](#prismachatroomrepository)

###### Overrides

[`ChatRoomRepository`](../../application/ports/chat-room.repository.md#abstract-chatroomrepository).[`constructor`](../../application/ports/chat-room.repository.md#constructor)

#### Methods

##### addMember()

```ts
addMember(roomId, userId): Prisma__chat_room_usersClient<{
}, never, DefaultArgs, PrismaClientOptions>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `roomId` | `number` |
| `userId` | `number` |

###### Returns

`Prisma__chat_room_usersClient`\<\{
\}, `never`, `DefaultArgs`, `PrismaClientOptions`\>

###### Overrides

[`ChatRoomRepository`](../../application/ports/chat-room.repository.md#abstract-chatroomrepository).[`addMember`](../../application/ports/chat-room.repository.md#addmember)

##### addNewMembers()

```ts
addNewMembers(roomId, userIds): Promise<number[]>;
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

###### Overrides

[`ChatRoomRepository`](../../application/ports/chat-room.repository.md#abstract-chatroomrepository).[`addNewMembers`](../../application/ports/chat-room.repository.md#addnewmembers)

##### create()

```ts
create(room, creatorId): Prisma__chat_roomsClient<{
}, never, DefaultArgs, PrismaClientOptions>;
```

The room, with its creator as the first member.

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `room` | [`NewChatRoom`](../../application/ports/chat-records.md#newchatroom) |
| `creatorId` | `number` |

###### Returns

`Prisma__chat_roomsClient`\<\{
\}, `never`, `DefaultArgs`, `PrismaClientOptions`\>

###### Overrides

[`ChatRoomRepository`](../../application/ports/chat-room.repository.md#abstract-chatroomrepository).[`create`](../../application/ports/chat-room.repository.md#create)

##### createDirect()

```ts
createDirect(
   hash, 
   creatorId, 
   partnerId
): Prisma__chat_roomsClient<{
}, never, DefaultArgs, PrismaClientOptions>;
```

A private room with the hash and both users as members.

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `hash` | `string` |
| `creatorId` | `number` |
| `partnerId` | `number` |

###### Returns

`Prisma__chat_roomsClient`\<\{
\}, `never`, `DefaultArgs`, `PrismaClientOptions`\>

###### Overrides

[`ChatRoomRepository`](../../application/ports/chat-room.repository.md#abstract-chatroomrepository).[`createDirect`](../../application/ports/chat-room.repository.md#createdirect)

##### createLinked()

```ts
createLinked(
   link, 
   name, 
   ownerId
): Prisma__chat_roomsClient<{
}, never, DefaultArgs, PrismaClientOptions>;
```

Creates the task's or class's chat, owned by the task's creator or the
class's head teacher.

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `link` | [`ChatLink`](../../application/ports/chat-records.md#chatlink) |
| `name` | `string` |
| `ownerId` | `number` |

###### Returns

`Prisma__chat_roomsClient`\<\{
\}, `never`, `DefaultArgs`, `PrismaClientOptions`\>

###### Overrides

[`ChatRoomRepository`](../../application/ports/chat-room.repository.md#abstract-chatroomrepository).[`createLinked`](../../application/ports/chat-room.repository.md#createlinked)

##### delete()

```ts
delete(roomId): Promise<{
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

###### Overrides

[`ChatRoomRepository`](../../application/ports/chat-room.repository.md#abstract-chatroomrepository).[`delete`](../../application/ports/chat-room.repository.md#delete)

##### endMembership()

```ts
endMembership(membership): Prisma__chat_room_usersClient<{
}, never, DefaultArgs, PrismaClientOptions>;
```

Sets left_at: the user has left the room, and their messages stay.

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `membership` | \{ \} |

###### Returns

`Prisma__chat_room_usersClient`\<\{
\}, `never`, `DefaultArgs`, `PrismaClientOptions`\>

###### Overrides

[`ChatRoomRepository`](../../application/ports/chat-room.repository.md#abstract-chatroomrepository).[`endMembership`](../../application/ports/chat-room.repository.md#endmembership)

##### ensureMembers()

```ts
ensureMembers(roomId, userIds): Promise<number[]>;
```

Gives each user an active membership; returns those who got a new one.

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `roomId` | `number` |
| `userIds` | `number`[] |

###### Returns

`Promise`\<`number`[]\>

###### Overrides

[`ChatRoomRepository`](../../application/ports/chat-room.repository.md#abstract-chatroomrepository).[`ensureMembers`](../../application/ports/chat-room.repository.md#ensuremembers)

##### exists()

```ts
exists(roomId): Promise<boolean>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `roomId` | `number` |

###### Returns

`Promise`\<`boolean`\>

###### Overrides

[`ChatRoomRepository`](../../application/ports/chat-room.repository.md#abstract-chatroomrepository).[`exists`](../../application/ports/chat-room.repository.md#exists)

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

[`ChatRoomRepository`](../../application/ports/chat-room.repository.md#abstract-chatroomrepository).[`findActiveMembership`](../../application/ports/chat-room.repository.md#findactivemembership)

##### findActiveOf()

```ts
findActiveOf(userId): PrismaPromise<(object & object)[]>;
```

The user's active rooms, each with its newest message (#147 FE12, K10).

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `userId` | `number` |

###### Returns

`PrismaPromise`\<(`object` & `object`)[]\>

###### Overrides

[`ChatRoomRepository`](../../application/ports/chat-room.repository.md#abstract-chatroomrepository).[`findActiveOf`](../../application/ports/chat-room.repository.md#findactiveof)

##### findActiveRoomIds()

```ts
findActiveRoomIds(userId): Promise<number[]>;
```

The IDs of the user's active rooms (a socket's channels, M20).

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `userId` | `number` |

###### Returns

`Promise`\<`number`[]\>

###### Overrides

[`ChatRoomRepository`](../../application/ports/chat-room.repository.md#abstract-chatroomrepository).[`findActiveRoomIds`](../../application/ports/chat-room.repository.md#findactiveroomids)

##### findByHash()

```ts
findByHash(hash): Prisma__chat_roomsClient<
  | {
}
| null, null, DefaultArgs, PrismaClientOptions>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `hash` | `string` |

###### Returns

`Prisma__chat_roomsClient`\<
  \| \{
\}
  \| `null`, `null`, `DefaultArgs`, `PrismaClientOptions`\>

###### Overrides

[`ChatRoomRepository`](../../application/ports/chat-room.repository.md#abstract-chatroomrepository).[`findByHash`](../../application/ports/chat-room.repository.md#findbyhash)

##### findById()

```ts
findById(roomId): Prisma__chat_roomsClient<
  | {
}
| null, null, DefaultArgs, PrismaClientOptions>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `roomId` | `number` |

###### Returns

`Prisma__chat_roomsClient`\<
  \| \{
\}
  \| `null`, `null`, `DefaultArgs`, `PrismaClientOptions`\>

###### Overrides

[`ChatRoomRepository`](../../application/ports/chat-room.repository.md#abstract-chatroomrepository).[`findById`](../../application/ports/chat-room.repository.md#findbyid)

##### findCreator()

```ts
findCreator(roomId): Prisma__chat_roomsClient<
  | {
  created_by: number;
}
| null, null, DefaultArgs, PrismaClientOptions>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `roomId` | `number` |

###### Returns

`Prisma__chat_roomsClient`\<
  \| \{
  `created_by`: `number`;
\}
  \| `null`, `null`, `DefaultArgs`, `PrismaClientOptions`\>

###### Overrides

[`ChatRoomRepository`](../../application/ports/chat-room.repository.md#abstract-chatroomrepository).[`findCreator`](../../application/ports/chat-room.repository.md#findcreator)

##### findLinked()

```ts
findLinked(link): Prisma__chat_roomsClient<
  | {
}
| null, null, DefaultArgs, PrismaClientOptions>;
```

The task's or class's public chat, the oldest if there are several.

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `link` | [`ChatLink`](../../application/ports/chat-records.md#chatlink) |

###### Returns

`Prisma__chat_roomsClient`\<
  \| \{
\}
  \| `null`, `null`, `DefaultArgs`, `PrismaClientOptions`\>

###### Overrides

[`ChatRoomRepository`](../../application/ports/chat-room.repository.md#abstract-chatroomrepository).[`findLinked`](../../application/ports/chat-room.repository.md#findlinked)

##### lockDirect()

```ts
lockDirect(hash): Promise<void>;
```

Holds a transaction lock on the direct chat's hash, so two first
messages don't create two rooms.

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `hash` | `string` |

###### Returns

`Promise`\<`void`\>

###### Overrides

[`ChatRoomRepository`](../../application/ports/chat-room.repository.md#abstract-chatroomrepository).[`lockDirect`](../../application/ports/chat-room.repository.md#lockdirect)

##### lockLink()

```ts
lockLink(link): Promise<void>;
```

Holds a transaction lock on the task or class, so two first calls don't
create two chats.

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `link` | [`ChatLink`](../../application/ports/chat-records.md#chatlink) |

###### Returns

`Promise`\<`void`\>

###### Overrides

[`ChatRoomRepository`](../../application/ports/chat-room.repository.md#abstract-chatroomrepository).[`lockLink`](../../application/ports/chat-room.repository.md#locklink)

##### markRead()

```ts
markRead(
   roomId, 
   userId, 
   upTo
): Promise<{
  after: number | null;
  before: number | null;
}>;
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

`Promise`\<\{
  `after`: `number` \| `null`;
  `before`: `number` \| `null`;
\}\>

###### Overrides

[`ChatRoomRepository`](../../application/ports/chat-room.repository.md#abstract-chatroomrepository).[`markRead`](../../application/ports/chat-room.repository.md#markread)

##### unreadCounts()

```ts
unreadCounts(userId): Promise<Map<number, number>>;
```

#160 (P5): others' messages after the user's read marker, or after
joining without one, per active room; rooms with none are missing.

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `userId` | `number` |

###### Returns

`Promise`\<`Map`\<`number`, `number`\>\>

###### Overrides

[`ChatRoomRepository`](../../application/ports/chat-room.repository.md#abstract-chatroomrepository).[`unreadCounts`](../../application/ports/chat-room.repository.md#unreadcounts)

##### update()

```ts
update(roomId, __namedParameters): Prisma__chat_roomsClient<{
}, never, DefaultArgs, PrismaClientOptions>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `roomId` | `number` |
| `__namedParameters` | \{ `name?`: `string`; \} |
| `__namedParameters.name?` | `string` |

###### Returns

`Prisma__chat_roomsClient`\<\{
\}, `never`, `DefaultArgs`, `PrismaClientOptions`\>

###### Overrides

[`ChatRoomRepository`](../../application/ports/chat-room.repository.md#abstract-chatroomrepository).[`update`](../../application/ports/chat-room.repository.md#update)
