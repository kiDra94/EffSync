---
description: "contexts/communication/presentation/dto/update-chat-message.dto in EffSync's backend code: its exports and their doc comments."
---

# contexts/communication/presentation/dto/update-chat-message.dto

## Classes

### UpdateChatMessageDto

Body of PATCH /api/chat-rooms/messages/\{id\}: the new text.

#### Extends

- `Partial`\<[`CreateChatMessageDto`](create-chat-message.dto.md#createchatmessagedto)\>

#### Constructors

##### Constructor

```ts
new UpdateChatMessageDto(): UpdateChatMessageDto;
```

###### Returns

[`UpdateChatMessageDto`](#updatechatmessagedto)

###### Inherited from

`PartialType(CreateChatMessageDto).constructor`

##### Constructor

```ts
new UpdateChatMessageDto(...args): UpdateChatMessageDto;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| ...`args` | `any`[] |

###### Returns

[`UpdateChatMessageDto`](#updatechatmessagedto)

###### Inherited from

`PartialType(CreateChatMessageDto).constructor`

#### Properties

| Property | Type | Description | Inherited from |
| ------ | ------ | ------ | ------ |
| <a id="property-file-path"></a> `file_path?` | `string` | A file's path, shown with the message. | [`CreateChatMessageDto`](create-chat-message.dto.md#createchatmessagedto).[`file_path`](create-chat-message.dto.md#property-file-path) |
| <a id="property-message"></a> `message?` | `string` | The message's text. | [`CreateChatMessageDto`](create-chat-message.dto.md#createchatmessagedto).[`message`](create-chat-message.dto.md#property-message) |
| <a id="property-room-id"></a> `room_id?` | `number` | Ignored: the room comes from the path. | [`CreateChatMessageDto`](create-chat-message.dto.md#createchatmessagedto).[`room_id`](create-chat-message.dto.md#property-room-id) |
| <a id="property-user-id"></a> `user_id?` | `number` | Ignored: the sender is the requester. | [`CreateChatMessageDto`](create-chat-message.dto.md#createchatmessagedto).[`user_id`](create-chat-message.dto.md#property-user-id) |
