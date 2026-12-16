---
description: "contexts/notifications/infrastructure/persistence/prisma-notification.repository in EffSync's backend code: its exports and their doc comments."
---

# contexts/notifications/infrastructure/persistence/prisma-notification.repository

## Classes

### PrismaNotificationRepository

Notifications on Prisma: the queries NotificationsService made before M23.

#### Extends

- [`NotificationRepository`](../../application/ports/notification.repository.md#abstract-notificationrepository)

#### Constructors

##### Constructor

```ts
new PrismaNotificationRepository(unitOfWork): PrismaNotificationRepository;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `unitOfWork` | [`PrismaUnitOfWork`](../../../../shared/infrastructure/prisma/prisma-unit-of-work.md#prismaunitofwork) |

###### Returns

[`PrismaNotificationRepository`](#prismanotificationrepository)

###### Overrides

[`NotificationRepository`](../../application/ports/notification.repository.md#abstract-notificationrepository).[`constructor`](../../application/ports/notification.repository.md#constructor)

#### Methods

##### countUnread()

```ts
countUnread(userId): PrismaPromise<number>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `userId` | `number` |

###### Returns

`PrismaPromise`\<`number`\>

###### Overrides

[`NotificationRepository`](../../application/ports/notification.repository.md#abstract-notificationrepository).[`countUnread`](../../application/ports/notification.repository.md#countunread)

##### create()

```ts
create(notification): Prisma__notificationsClient<{
}, never, DefaultArgs, PrismaClientOptions>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `notification` | [`NewNotification`](../../application/ports/notification-records.md#newnotification) |

###### Returns

`Prisma__notificationsClient`\<\{
\}, `never`, `DefaultArgs`, `PrismaClientOptions`\>

###### Overrides

[`NotificationRepository`](../../application/ports/notification.repository.md#abstract-notificationrepository).[`create`](../../application/ports/notification.repository.md#create)

##### delete()

```ts
delete(notificationId): Promise<void>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `notificationId` | `number` |

###### Returns

`Promise`\<`void`\>

###### Overrides

[`NotificationRepository`](../../application/ports/notification.repository.md#abstract-notificationrepository).[`delete`](../../application/ports/notification.repository.md#delete)

##### findById()

```ts
findById(notificationId): Prisma__notificationsClient<
  | {
}
| null, null, DefaultArgs, PrismaClientOptions>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `notificationId` | `number` |

###### Returns

`Prisma__notificationsClient`\<
  \| \{
\}
  \| `null`, `null`, `DefaultArgs`, `PrismaClientOptions`\>

###### Overrides

[`NotificationRepository`](../../application/ports/notification.repository.md#abstract-notificationrepository).[`findById`](../../application/ports/notification.repository.md#findbyid)

##### findPageOf()

```ts
findPageOf(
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

###### Overrides

[`NotificationRepository`](../../application/ports/notification.repository.md#abstract-notificationrepository).[`findPageOf`](../../application/ports/notification.repository.md#findpageof)

##### markAllRead()

```ts
markAllRead(userId): Promise<number>;
```

The number of notifications marked.

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `userId` | `number` |

###### Returns

`Promise`\<`number`\>

###### Overrides

[`NotificationRepository`](../../application/ports/notification.repository.md#abstract-notificationrepository).[`markAllRead`](../../application/ports/notification.repository.md#markallread)

##### markChatRead()

```ts
markChatRead(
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

###### Overrides

[`NotificationRepository`](../../application/ports/notification.repository.md#abstract-notificationrepository).[`markChatRead`](../../application/ports/notification.repository.md#markchatread)

##### markRead()

```ts
markRead(notificationId): Prisma__notificationsClient<{
}, never, DefaultArgs, PrismaClientOptions>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `notificationId` | `number` |

###### Returns

`Prisma__notificationsClient`\<\{
\}, `never`, `DefaultArgs`, `PrismaClientOptions`\>

###### Overrides

[`NotificationRepository`](../../application/ports/notification.repository.md#abstract-notificationrepository).[`markRead`](../../application/ports/notification.repository.md#markread)

##### userExists()

```ts
userExists(userId): Promise<boolean>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `userId` | `number` |

###### Returns

`Promise`\<`boolean`\>

###### Overrides

[`NotificationRepository`](../../application/ports/notification.repository.md#abstract-notificationrepository).[`userExists`](../../application/ports/notification.repository.md#userexists)
