---
description: "contexts/notifications/application/comment-mail.service in EffSync's backend code: its exports and their doc comments."
---

# contexts/notifications/application/comment-mail.service

## Classes

### CommentMailService

The comment mail (#161), only for users who switched it on (default: off,
P1). With the digest on, comments come in the digest instead (P6).

#### Extends

- [`CommentMailer`](comment-mailer.md#abstract-commentmailer)

#### Constructors

##### Constructor

```ts
new CommentMailService(email, preferences): CommentMailService;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `email` | [`EmailService`](email.service.md#emailservice) |
| `preferences` | [`EmailPreferenceRepository`](ports/email.repository.md#abstract-emailpreferencerepository) |

###### Returns

[`CommentMailService`](#commentmailservice)

###### Overrides

[`CommentMailer`](comment-mailer.md#abstract-commentmailer).[`constructor`](comment-mailer.md#constructor)

#### Methods

##### sendCommentMail()

```ts
sendCommentMail(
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

###### Overrides

[`CommentMailer`](comment-mailer.md#abstract-commentmailer).[`sendCommentMail`](comment-mailer.md#sendcommentmail)
