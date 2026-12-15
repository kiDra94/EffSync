---
description: "contexts/notifications/application/mention-mailer in EffSync's backend code: its exports and their doc comments."
---

# contexts/notifications/application/mention-mailer

## Classes

### `abstract` MentionMailer

Mails a user who was `@mentioned` in a comment (T09). task-management's
comments call it; the notifications context's EmailService implements it
(moved here from task-management in M23, so the dependency runs from
task-management to notifications only).

#### Extended by

- [`EmailService`](email.service.md#emailservice)

#### Constructors

##### Constructor

```ts
new MentionMailer(): MentionMailer;
```

###### Returns

[`MentionMailer`](#abstract-mentionmailer)

#### Methods

##### sendMentionEmail()

```ts
abstract sendMentionEmail(
   userId, 
   email, 
   commenterName, 
   taskTitle, 
   commentExcerpt
): Promise<boolean>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `userId` | `number` |
| `email` | `string` |
| `commenterName` | `string` |
| `taskTitle` | `string` |
| `commentExcerpt` | `string` |

###### Returns

`Promise`\<`boolean`\>
