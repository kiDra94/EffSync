---
description: "contexts/notifications/application/deadline-mail.service in EffSync's backend code: its exports and their doc comments."
---

# contexts/notifications/application/deadline-mail.service

## Classes

### DeadlineMailService

The deadline mail, only for users who want it (T46; default: yes).

#### Extends

- [`DeadlineMailer`](deadline-mailer.md#abstract-deadlinemailer)

#### Constructors

##### Constructor

```ts
new DeadlineMailService(email, preferences): DeadlineMailService;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `email` | [`EmailService`](email.service.md#emailservice) |
| `preferences` | [`EmailPreferenceRepository`](ports/email.repository.md#abstract-emailpreferencerepository) |

###### Returns

[`DeadlineMailService`](#deadlinemailservice)

###### Overrides

[`DeadlineMailer`](deadline-mailer.md#abstract-deadlinemailer).[`constructor`](deadline-mailer.md#constructor)

#### Methods

##### sendDeadlineReminder()

```ts
sendDeadlineReminder(
   recipient, 
   taskTitle, 
   deadline
): Promise<boolean>;
```

true if a mail was sent.

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `recipient` | [`MailRecipient`](deadline-mailer.md#mailrecipient) |
| `taskTitle` | `string` |
| `deadline` | `Date` |

###### Returns

`Promise`\<`boolean`\>

###### Overrides

[`DeadlineMailer`](deadline-mailer.md#abstract-deadlinemailer).[`sendDeadlineReminder`](deadline-mailer.md#senddeadlinereminder)
