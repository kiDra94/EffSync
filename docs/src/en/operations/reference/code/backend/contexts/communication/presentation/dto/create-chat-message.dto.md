---
description: "contexts/communication/presentation/dto/create-chat-message.dto in EffSync's backend code: its exports and their doc comments."
---

# contexts/communication/presentation/dto/create-chat-message.dto

## Classes

### CreateChatMessageDto

A chat message's fields; POST /api/chat-rooms/\{id\}/messages reads message (or
content) and file_path.

#### Constructors

##### Constructor

```ts
new CreateChatMessageDto(): CreateChatMessageDto;
```

###### Returns

[`CreateChatMessageDto`](#createchatmessagedto)

#### Properties

| Property | Type | Description |
| ------ | ------ | ------ |
| <a id="property-file-path"></a> `file_path?` | `string` | A file's path, shown with the message. |
| <a id="property-message"></a> `message` | `string` | The message's text. |
| <a id="property-room-id"></a> `room_id` | `number` | Ignored: the room comes from the path. |
| <a id="property-user-id"></a> `user_id` | `number` | Ignored: the sender is the requester. |
