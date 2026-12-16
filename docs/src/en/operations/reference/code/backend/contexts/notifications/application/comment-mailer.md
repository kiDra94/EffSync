---
description: "contexts/notifications/application/comment-mailer in EffSync's backend code: its exports and their doc comments."
---

# contexts/notifications/application/comment-mailer

## Classes

### `abstract` CommentMailer

Mails a user about a new comment on a task they are involved in (#161,
F13), if they want comment mails and get no digest. task-management's
comments call it, like MentionMailer.

#### Extended by

- [`CommentMailService`](comment-mail.service.md#commentmailservice)

#### Constructors

##### Constructor

```ts
new CommentMailer(): CommentMailer;
```

###### Returns

[`CommentMailer`](#abstract-commentmailer)

#### Methods

##### sendCommentMail()

```ts
abstract sendCommentMail(
   recipient, 
   commenterName, 
   taskTitle, 
   commentExcerpt
): Promise<boolean>;
```

true if a mail was sent.

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `recipient` | [`MailRecipient`](deadline-mailer.md#mailrecipient) |
| `commenterName` | `string` |
| `taskTitle` | `string` |
| `commentExcerpt` | `string` |

###### Returns

`Promise`\<`boolean`\>
