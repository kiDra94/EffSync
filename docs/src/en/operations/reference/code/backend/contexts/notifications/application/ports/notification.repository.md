---
description: "contexts/notifications/application/ports/notification.repository in EffSync's backend code: its exports and their doc comments."
---

# contexts/notifications/application/ports/notification.repository

## Classes

### `abstract` NotificationRepository

In-app notifications (port); the queries NotificationsService made before M23.

#### Extended by

- [`PrismaNotificationRepository`](../../infrastructure/persistence/prisma-notification.repository.md#prismanotificationrepository)

#### Constructors

##### Constructor

```ts
new NotificationRepository(): NotificationRepository;
```

###### Returns

[`NotificationRepository`](#abstract-notificationrepository)

#### Methods

##### countUnread()

```ts
abstract countUnread(userId): Promise<number>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `userId` | `number` |

###### Returns

`Promise`\<`number`\>

##### create()

```ts
abstract create(notification): Promise<{
}>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `notification` | [`NewNotification`](notification-records.md#newnotification) |

###### Returns

`Promise`\<\{
\}\>

##### delete()

```ts
abstract delete(notificationId): Promise<void>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `notificationId` | `number` |

###### Returns

`Promise`\<`void`\>

##### findById()

```ts
abstract findById(notificationId): Promise<
  | {
}
| null>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `notificationId` | `number` |

###### Returns

`Promise`\<
  \| \{
\}
  \| `null`\>

##### findPageOf()

```ts
abstract findPageOf(
   userId, 
   isRead, 
   page
): Promise<{
  notifications: object[];
  total: number;
}>;
```

One page of the user's notifications, newest first, and their number (M37).

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `userId` | `number` |
| `isRead` | `boolean` \| `undefined` |
| `page` | \{ `skip`: `number`; `take`: `number`; \} |
| `page.skip` | `number` |
| `page.take` | `number` |

###### Returns

`Promise`\<\{
  `notifications`: `object`[];
  `total`: `number`;
\}\>

##### markAllRead()

```ts
abstract markAllRead(userId): Promise<number>;
```

The number of notifications marked.

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `userId` | `number` |

###### Returns

`Promise`\<`number`\>

##### markChatRead()

```ts
abstract markChatRead(
   userId, 
   roomId, 
   upToMessageId
): Promise<number[]>;
```

#160: marks the user's unread notifications of a chat room up to a
message (all with null) in one statement; the ids this call marked.

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `userId` | `number` |
| `roomId` | `number` |
| `upToMessageId` | `number` \| `null` |

###### Returns

`Promise`\<`number`[]\>

##### markRead()

```ts
abstract markRead(notificationId): Promise<{
}>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `notificationId` | `number` |

###### Returns

`Promise`\<\{
\}\>

##### userExists()

```ts
abstract userExists(userId): Promise<boolean>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `userId` | `number` |

###### Returns

`Promise`\<`boolean`\>
