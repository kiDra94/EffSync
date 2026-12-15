---
description: "contexts/communication/domain/chat-notification in EffSync's backend code: its exports and their doc comments."
---

# contexts/communication/domain/chat-notification

## Interfaces

### Sender

What the other members of a room read about a new message (T44): the
sender's name and the first 80 characters.

#### Properties

| Property | Type |
| ------ | ------ |
| <a id="property-firstname"></a> `firstname` | `string` |
| <a id="property-lastname"></a> `lastname` | `string` |
| <a id="property-username"></a> `username` | `string` |

## Functions

### chatNotificationText()

```ts
function chatNotificationText(name, message): string;
```

The notification text of a chat message: the sender and the first 80
characters.

#### Parameters

| Parameter | Type |
| ------ | ------ |
| `name` | `string` |
| `message` | `string` |

#### Returns

`string`

***

### roomChannel()

```ts
function roomChannel(roomId): string;
```

The realtime channel of a room's sockets.

#### Parameters

| Parameter | Type |
| ------ | ------ |
| `roomId` | `number` |

#### Returns

`string`

***

### senderName()

```ts
function senderName(sender): string;
```

The sender's full name, else the username, else Jemand.

#### Parameters

| Parameter | Type |
| ------ | ------ |
| `sender` | [`Sender`](#sender) \| `null` |

#### Returns

`string`
