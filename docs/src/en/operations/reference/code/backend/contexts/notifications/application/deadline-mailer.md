---
description: "contexts/notifications/application/deadline-mailer in EffSync's backend code: its exports and their doc comments."
---

# contexts/notifications/application/deadline-mailer

## Classes

### `abstract` DeadlineMailer

Mails a task's assignee about its deadline (T46), if they want deadline
mails (email_preferences.email_on_deadline). task-management's deadline
jobs call it (M23).

#### Extended by

- [`DeadlineMailService`](deadline-mail.service.md#deadlinemailservice)

#### Constructors

##### Constructor

```ts
new DeadlineMailer(): DeadlineMailer;
```

###### Returns

[`DeadlineMailer`](#abstract-deadlinemailer)

#### Methods

##### sendDeadlineReminder()

```ts
abstract sendDeadlineReminder(
   recipient, 
   taskTitle, 
   deadline
): Promise<boolean>;
```

true if a mail was sent.

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `recipient` | [`MailRecipient`](#mailrecipient) |
| `taskTitle` | `string` |
| `deadline` | `Date` |

###### Returns

`Promise`\<`boolean`\>

## Interfaces

### MailRecipient

A user a deadline mail goes to.

#### Properties

| Property | Type |
| ------ | ------ |
| <a id="property-email"></a> `email` | `string` \| `null` |
| <a id="property-user-id"></a> `user_id` | `number` |
