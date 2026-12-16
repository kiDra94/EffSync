---
description: "api/notification in EffSync's frontend code: its exports and their doc comments."
---

# api/notification

## Functions

### deleteNotification()

```ts
function deleteNotification(notification_id): Promise<void>;
```

Deletes a notification.

#### Parameters

| Parameter | Type |
| ------ | ------ |
| `notification_id` | `any` |

#### Returns

`Promise`\<`void`\>

***

### fetchNotificationPage()

```ts
function fetchNotificationPage(page?): Promise<{
  meta: any;
  notifications: any[];
}>;
```

One page, newest first (M37: the API pages the list, 50 by default)

#### Parameters

| Parameter | Type | Default value |
| ------ | ------ | ------ |
| `page?` | `number` | `1` |

#### Returns

`Promise`\<\{
  `meta`: `any`;
  `notifications`: `any`[];
\}\>

***

### fetchUnreadCount()

```ts
function fetchUnreadCount(): Promise<any>;
```

All of the user's unread notifications, also those beyond the loaded page.

#### Returns

`Promise`\<`any`\>

***

### markAllNotificationsAsRead()

```ts
function markAllNotificationsAsRead(): Promise<void>;
```

Marks all of the user's notifications as read.

#### Returns

`Promise`\<`void`\>

***

### markNotificationAsRead()

```ts
function markNotificationAsRead(notification_id): Promise<any>;
```

Marks one notification as read (PATCH /notifications/\{id\}/read, review M37).

#### Parameters

| Parameter | Type |
| ------ | ------ |
| `notification_id` | `any` |

#### Returns

`Promise`\<`any`\>
