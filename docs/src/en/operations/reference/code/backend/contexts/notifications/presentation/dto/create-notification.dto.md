---
description: "contexts/notifications/presentation/dto/create-notification.dto in EffSync's backend code: its exports and their doc comments."
---

# contexts/notifications/presentation/dto/create-notification.dto

## Classes

### CreateNotificationDto

Body of POST /api/notifications.

#### Constructors

##### Constructor

```ts
new CreateNotificationDto(): CreateNotificationDto;
```

###### Returns

[`CreateNotificationDto`](#createnotificationdto)

#### Properties

| Property | Type | Description |
| ------ | ------ | ------ |
| <a id="property-is-read"></a> `is_read?` | `boolean` | Whether it starts as read; unread by default. |
| <a id="property-text"></a> `text` | `string` | The text the user sees. |
| <a id="property-type"></a> `type` | `string` | The kind of notification, such as task_assigned. |
| <a id="property-user-id"></a> `user_id` | `number` | The user who gets the notification. |
