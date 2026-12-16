---
description: "contexts/communication/presentation/dto/create-chat-room.dto in EffSync's backend code: its exports and their doc comments."
---

# contexts/communication/presentation/dto/create-chat-room.dto

## Classes

### CreateChatRoomDto

Body of POST /api/chat-rooms: a room of one's own.

#### Constructors

##### Constructor

```ts
new CreateChatRoomDto(): CreateChatRoomDto;
```

###### Returns

[`CreateChatRoomDto`](#createchatroomdto)

#### Properties

| Property | Type | Description |
| ------ | ------ | ------ |
| <a id="property-class-id"></a> `class_id?` | `number` | Ignored: a class's chat opens through its own route. |
| <a id="property-direct-chat-hash"></a> `direct_chat_hash?` | `string` | Ignored: POST /api/chat-rooms/direct opens direct chats. |
| <a id="property-is-private"></a> `is_private?` | `boolean` | Marks the room as private; direct chats are, task and class chats are not. |
| <a id="property-name"></a> `name?` | `string` | The room's name. |
| <a id="property-task-id"></a> `task_id?` | `number` | Ignored: a task's chat opens through its own route. |
