---
description: "contexts/notifications/presentation/notifications.controller in EffSync's backend code: its exports and their doc comments."
---

# contexts/notifications/presentation/notifications.controller

## Classes

### NotificationsController

The routes of /api/notifications: the user's notifications, read and unread.

#### Constructors

##### Constructor

```ts
new NotificationsController(notificationsService): NotificationsController;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `notificationsService` | [`NotificationsService`](../application/notifications.service.md#notificationsservice) |

###### Returns

[`NotificationsController`](#notificationscontroller)

#### Methods

##### create()

```ts
create(createDto): Promise<
  | {
}
| null>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `createDto` | [`CreateNotificationDto`](dto/create-notification.dto.md#createnotificationdto) |

###### Returns

`Promise`\<
  \| \{
\}
  \| `null`\>

##### findAll()

```ts
findAll(req, query): Promise<{
  data: object[];
  meta: {
     limit: number;
     page: number;
     total: number;
     totalPages: number;
  };
}>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `req` | [`AuthenticatedRequest`](../../identity-access/presentation/security/authenticated-request.md#authenticatedrequest) |
| `query` | [`QueryNotificationsDto`](dto/query-notifications.dto.md#querynotificationsdto) |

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
findOne(id, req): Promise<{
}>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `id` | `number` |
| `req` | [`AuthenticatedRequest`](../../identity-access/presentation/security/authenticated-request.md#authenticatedrequest) |

###### Returns

`Promise`\<\{
\}\>

##### getUnreadCount()

```ts
getUnreadCount(req): Promise<{
  unread_count: number;
}>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `req` | [`AuthenticatedRequest`](../../identity-access/presentation/security/authenticated-request.md#authenticatedrequest) |

###### Returns

`Promise`\<\{
  `unread_count`: `number`;
\}\>

##### markAllAsRead()

```ts
markAllAsRead(req): Promise<{
  message: string;
}>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `req` | [`AuthenticatedRequest`](../../identity-access/presentation/security/authenticated-request.md#authenticatedrequest) |

###### Returns

`Promise`\<\{
  `message`: `string`;
\}\>

##### markAsRead()

```ts
markAsRead(id, req): Promise<{
}>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `id` | `number` |
| `req` | [`AuthenticatedRequest`](../../identity-access/presentation/security/authenticated-request.md#authenticatedrequest) |

###### Returns

`Promise`\<\{
\}\>

##### remove()

```ts
remove(id, req): Promise<{
  message: string;
  notification_id: number;
}>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `id` | `number` |
| `req` | [`AuthenticatedRequest`](../../identity-access/presentation/security/authenticated-request.md#authenticatedrequest) |

###### Returns

`Promise`\<\{
  `message`: `string`;
  `notification_id`: `number`;
\}\>
