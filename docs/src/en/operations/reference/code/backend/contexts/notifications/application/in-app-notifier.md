---
description: "contexts/notifications/application/in-app-notifier in EffSync's backend code: its exports and their doc comments."
---

# contexts/notifications/application/in-app-notifier

## Classes

### InAppNotifier

The Notifier port on the in-app notifications (M16, in the context since M23).

#### Extends

- [`Notifier`](notifier.md#abstract-notifier)

#### Constructors

##### Constructor

```ts
new InAppNotifier(notifications): InAppNotifier;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `notifications` | [`NotificationsService`](notifications.service.md#notificationsservice) |

###### Returns

[`InAppNotifier`](#inappnotifier)

###### Overrides

[`Notifier`](notifier.md#abstract-notifier).[`constructor`](notifier.md#constructor)

#### Methods

##### markChatRead()

```ts
markChatRead(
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

###### Overrides

[`Notifier`](notifier.md#abstract-notifier).[`markChatRead`](notifier.md#markchatread)

##### notify()

```ts
notify(__namedParameters): Promise<void>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `__namedParameters` | [`NotificationRequest`](notifier.md#notificationrequest) |

###### Returns

`Promise`\<`void`\>

###### Overrides

[`Notifier`](notifier.md#abstract-notifier).[`notify`](notifier.md#notify)
