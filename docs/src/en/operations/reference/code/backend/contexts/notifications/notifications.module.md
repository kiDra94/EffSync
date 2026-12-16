---
description: "contexts/notifications/notifications.module in EffSync's backend code: its exports and their doc comments."
---

# contexts/notifications/notifications.module

## Classes

### NotificationsModule

notifications (GOALS.md M23): in-app notifications, e-mail and the e-mail
preferences. Global, because the other contexts use its ports (Notifier,
MentionMailer, DeadlineMailer, CommentMailer) and identity-access's PasswordResetMailer
is bound here; RealtimePublisher comes from the shared transport.

#### Constructors

##### Constructor

```ts
new NotificationsModule(): NotificationsModule;
```

###### Returns

[`NotificationsModule`](#notificationsmodule)
