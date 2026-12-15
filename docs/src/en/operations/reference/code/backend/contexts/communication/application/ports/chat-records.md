---
description: "contexts/communication/application/ports/chat-records in EffSync's backend code: its exports and their doc comments."
---

# contexts/communication/application/ports/chat-records

## Interfaces

### NewChatRoom

A new room's fields; the repository ignores the links and the hash (T29,
T113).

#### Properties

| Property | Type |
| ------ | ------ |
| <a id="property-class-id"></a> `class_id?` | `number` |
| <a id="property-direct-chat-hash"></a> `direct_chat_hash?` | `string` |
| <a id="property-is-private"></a> `is_private?` | `boolean` |
| <a id="property-name"></a> `name?` | `string` |
| <a id="property-task-id"></a> `task_id?` | `number` |

## Type Aliases

### ChatLink

```ts
type ChatLink = 
  | {
  task_id: number;
}
  | {
  class_id: number;
};
```

What a group chat is linked to (T29, M21).

***

### ChatMessageRecord

```ts
type ChatMessageRecord = Prisma.chat_messagesGetPayload<object>;
```

A chat message's row.

***

### ChatMessageWithAuthor

```ts
type ChatMessageWithAuthor = Prisma.chat_messagesGetPayload<{
  include: {
     users: {
        select: {
           firstname: true;
           lastname: true;
           user_id: true;
           username: true;
        };
     };
  };
}>;
```

A message with its author's name.

***

### ChatRoomListEntry

```ts
type ChatRoomListEntry = Prisma.chat_roomsGetPayload<{
  include: {
     chat_messages: {
        select: {
           created_at: true;
           file_path: true;
           message: true;
           message_id: true;
           user_id: true;
           users: {
              select: {
                 firstname: true;
                 lastname: true;
                 username: true;
              };
           };
        };
     };
     chat_room_users: {
        select: {
           joined_at: true;
           last_read_message_id: true;
           user_id: true;
           users: {
              select: {
                 firstname: true;
                 lastname: true;
                 user_id: true;
                 username: true;
              };
           };
        };
     };
  };
}>;
```

#147 FE12 (K10): a room in the list, with its newest message; #160: and
each member's read marker, which the service keeps in direct chats only.

***

### ChatRoomRecord

```ts
type ChatRoomRecord = Prisma.chat_roomsGetPayload<object>;
```

A chat room's row.

***

### ChatRoomWithMembers

```ts
type ChatRoomWithMembers = Prisma.chat_roomsGetPayload<{
  include: {
     chat_room_users: {
        select: {
           joined_at: true;
           user_id: true;
           users: {
              select: {
                 firstname: true;
                 lastname: true;
                 user_id: true;
                 username: true;
              };
           };
        };
     };
  };
}>;
```

A room with its members and their names.

***

### MembershipRecord

```ts
type MembershipRecord = Prisma.chat_room_usersGetPayload<object>;
```

A user's membership in a room; left_at is set once they leave.
