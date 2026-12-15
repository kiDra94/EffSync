---
description: "contexts/notifications/application/notifier in EffSync's backend code: its exports and their doc comments."
---

# contexts/notifications/application/notifier

## Classes

### `abstract` Notifier

The notifications context's application port (GOALS.md M16): other
contexts notify users only through it. InAppNotifier implements it (M23).

#### Extended by

- [`InAppNotifier`](in-app-notifier.md#inappnotifier)

#### Constructors

##### Constructor

```ts
new Notifier(): Notifier;
```

###### Returns

[`Notifier`](#abstract-notifier)

#### Methods

##### markChatRead()

```ts
abstract markChatRead(
   userId, 
   roomId, 
   upToMessageId
): Promise<void>;
```

#160: the user has read a chat room up to a message (all of it with
null, e.g. when leaving); its chat notifications up to there are read too.

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `userId` | `number` |
| `roomId` | `number` |
| `upToMessageId` | `number` \| `null` |

###### Returns

`Promise`\<`void`\>

##### notify()

```ts
abstract notify(request): Promise<void>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `request` | [`NotificationRequest`](#notificationrequest) |

###### Returns

`Promise`\<`void`\>

## Interfaces

### NotificationRequest

A notification for one user (T44, T72).

#### Properties

| Property | Type | Description |
| ------ | ------ | ------ |
| <a id="property-chat"></a> `chat?` | `object` | #160: the chat message it is about, so reading the room reads it |
| `chat.messageId` | `number` | - |
| `chat.roomId` | `number` | - |
| <a id="property-text"></a> `text` | `string` | - |
| <a id="property-type"></a> `type` | `string` | - |
| <a id="property-userid"></a> `userId` | `number` | - |
