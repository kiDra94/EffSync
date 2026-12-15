---
description: "contexts/notifications/application/notifications.service in EffSync's backend code: its exports and their doc comments."
---

# contexts/notifications/application/notifications.service

## Classes

### NotificationsService

A user's in-app notifications (T44, T72), live through notification:new.

#### Constructors

##### Constructor

```ts
new NotificationsService(notifications, realtime): NotificationsService;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `notifications` | [`NotificationRepository`](ports/notification.repository.md#abstract-notificationrepository) |
| `realtime` | [`RealtimePublisher`](../../../shared/application/realtime.md#abstract-realtimepublisher) |

###### Returns

[`NotificationsService`](#notificationsservice)

#### Methods

##### create()

```ts
create(input): Promise<
  | {
}
| null>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `input` | [`NewNotification`](ports/notification-records.md#newnotification) |

###### Returns

`Promise`\<
  \| \{
\}
  \| `null`\>

##### findAll()

```ts
findAll(
   userId, 
   isRead, 
   __namedParameters?
): Promise<{
  data: object[];
  meta: {
     limit: number;
     page: number;
     total: number;
     totalPages: number;
  };
}>;
```

GET /notifications: one page, newest first (M37: it had no paging).

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `userId` | `number` |
| `isRead` | `boolean` \| `undefined` |
| `__namedParameters?` | \{ `limit?`: `number`; `page?`: `number`; \} |
| `__namedParameters.limit?` | `number` |
| `__namedParameters.page?` | `number` |

###### Returns

`Promise`\<\{
  `data`: `object`[];
  `meta`: \{
     `limit`: `number`;
     `page`: `number`;
     `total`: `number`;
     `totalPages`: `number`;
  \};
\}\>

##### findOne()

```ts
findOne(notificationId): Promise<{
}>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `notificationId` | `number` |

###### Returns

`Promise`\<\{
\}\>

##### findOwn()

```ts
findOwn(notificationId, userId): Promise<{
}>;
```

The user's own notification; someone else's is a 404 (review M23).

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `notificationId` | `number` |
| `userId` | `number` |

###### Returns

`Promise`\<\{
\}\>

##### getUnreadCount()

```ts
getUnreadCount(userId): Promise<{
  unread_count: number;
}>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `userId` | `number` |

###### Returns

`Promise`\<\{
  `unread_count`: `number`;
\}\>

##### markAsRead()

```ts
markAsRead(notificationId, userId): Promise<{
}>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `notificationId` | `number` |
| `userId` | `number` |

###### Returns

`Promise`\<\{
\}\>

##### markChatRead()

```ts
markChatRead(
   userId, 
   roomId, 
   upToMessageId
): Promise<void>;
```

#160: reading a chat room reads its chat notifications up to the message
(all with null); the user's sockets hear which, and the new unread total,
so the bell and the chat badge follow without guessing (review).

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `userId` | `number` |
| `roomId` | `number` |
| `upToMessageId` | `number` \| `null` |

###### Returns

`Promise`\<`void`\>

##### markManyAsRead()

```ts
markManyAsRead(userId): Promise<{
  message: string;
}>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `userId` | `number` |

###### Returns

`Promise`\<\{
  `message`: `string`;
\}\>

##### remove()

```ts
remove(notificationId, userId): Promise<{
  message: string;
  notification_id: number;
}>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `notificationId` | `number` |
| `userId` | `number` |

###### Returns

`Promise`\<\{
  `message`: `string`;
  `notification_id`: `number`;
\}\>
