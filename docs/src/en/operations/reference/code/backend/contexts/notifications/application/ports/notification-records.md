---
description: "contexts/notifications/application/ports/notification-records in EffSync's backend code: its exports and their doc comments."
---

# contexts/notifications/application/ports/notification-records

## Interfaces

### EmailLogEntry

One line of email_logs.

#### Properties

| Property | Type |
| ------ | ------ |
| <a id="property-email-type"></a> `email_type` | `string` |
| <a id="property-error-message"></a> `error_message?` | `string` |
| <a id="property-recipient"></a> `recipient` | `string` |
| <a id="property-status"></a> `status` | `"sent"` \| `"failed"` |
| <a id="property-subject"></a> `subject` | `string` |
| <a id="property-user-id"></a> `user_id` | `number` |

***

### EmailPreferenceChanges

What a user changes in their e-mail preferences.

#### Properties

| Property | Type | Description |
| ------ | ------ | ------ |
| <a id="property-digest-frequency"></a> `digest_frequency?` | `"daily"` \| `"weekly"` | - |
| <a id="property-email-digest"></a> `email_digest?` | `boolean` | - |
| <a id="property-email-on-comment"></a> `email_on_comment?` | `boolean` | - |
| <a id="property-email-on-deadline"></a> `email_on_deadline?` | `boolean` | - |
| <a id="property-email-on-mention"></a> `email_on_mention?` | `boolean` | - |
| <a id="property-last-digest-at"></a> `last_digest_at?` | `null` | #161: set by the service only, when the digest is switched on |

***

### NewNotification

A new notification for one user.

#### Properties

| Property | Type | Description |
| ------ | ------ | ------ |
| <a id="property-chat-message-id"></a> `chat_message_id?` | `number` | - |
| <a id="property-chat-room-id"></a> `chat_room_id?` | `number` | #160: the chat message a chat_message notification is about |
| <a id="property-is-read"></a> `is_read?` | `boolean` | - |
| <a id="property-text"></a> `text` | `string` | - |
| <a id="property-type"></a> `type` | `string` | - |
| <a id="property-user-id-1"></a> `user_id` | `number` | - |

## Type Aliases

### EmailPreferenceRecord

```ts
type EmailPreferenceRecord = Prisma.email_preferencesGetPayload<object>;
```

A user's e-mail preferences row.

***

### NotificationRecord

```ts
type NotificationRecord = Prisma.notificationsGetPayload<object>;
```

A notification's row.
