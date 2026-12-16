---
description: "contexts/communication/presentation/dto/update-chat-room.dto in EffSync's backend code: its exports and their doc comments."
---

# contexts/communication/presentation/dto/update-chat-room.dto

## Classes

### UpdateChatRoomDto

#174 SR2: a room's creator may only rename it. The links (task, class,
direct chat) and the privacy flag stay as the server set them, or a room
of one's own could take over another chat (SECURITY_REVIEW.md Vuln 1).

#### Constructors

##### Constructor

```ts
new UpdateChatRoomDto(): UpdateChatRoomDto;
```

###### Returns

[`UpdateChatRoomDto`](#updatechatroomdto)

#### Properties

| Property | Type | Description |
| ------ | ------ | ------ |
| <a id="property-name"></a> `name?` | `string` | The room's new name. |
