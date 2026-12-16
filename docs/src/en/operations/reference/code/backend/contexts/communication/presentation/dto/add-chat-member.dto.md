---
description: "contexts/communication/presentation/dto/add-chat-member.dto in EffSync's backend code: its exports and their doc comments."
---

# contexts/communication/presentation/dto/add-chat-member.dto

## Classes

### AddChatMemberDto

Body of POST /api/chat-rooms/\{id\}/members.

#### Constructors

##### Constructor

```ts
new AddChatMemberDto(): AddChatMemberDto;
```

###### Returns

[`AddChatMemberDto`](#addchatmemberdto)

#### Properties

| Property | Type | Description |
| ------ | ------ | ------ |
| <a id="property-userid"></a> `userId` | `number` | The user who joins the room. |
