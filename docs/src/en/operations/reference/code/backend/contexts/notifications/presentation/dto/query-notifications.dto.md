---
description: "contexts/notifications/presentation/dto/query-notifications.dto in EffSync's backend code: its exports and their doc comments."
---

# contexts/notifications/presentation/dto/query-notifications.dto

## Classes

### QueryNotificationsDto

GET /notifications: the read filter and the page (M37).

#### Constructors

##### Constructor

```ts
new QueryNotificationsDto(): QueryNotificationsDto;
```

###### Returns

[`QueryNotificationsDto`](#querynotificationsdto)

#### Properties

| Property | Type | Description |
| ------ | ------ | ------ |
| <a id="property-is-read"></a> `is_read?` | `boolean` | true: only read notifications; false: only unread ones; left out: all. |
| <a id="property-limit"></a> `limit?` | `number` | Notifications per page, at most 100. |
| <a id="property-page"></a> `page?` | `number` | The page, from 1. |
