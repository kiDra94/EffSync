---
description: "contexts/notifications/application/email.service in EffSync's backend code: its exports and their doc comments."
---

# contexts/notifications/application/email.service

## Classes

### EmailService

Sends the app's e-mails and logs each in email_logs (M23, from
modules/email). A failed send is logged and answered with false.

#### Extends

- [`MentionMailer`](mention-mailer.md#abstract-mentionmailer)

#### Constructors

##### Constructor

```ts
new EmailService(logs, transport): EmailService;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `logs` | [`EmailLogRepository`](ports/email.repository.md#abstract-emaillogrepository) |
| `transport` | [`MailTransport`](ports/mail-transport.md#abstract-mailtransport) |

###### Returns

[`EmailService`](#emailservice)

###### Overrides

[`MentionMailer`](mention-mailer.md#abstract-mentionmailer).[`constructor`](mention-mailer.md#constructor)

#### Methods

##### sendAccountExistsEmail()

```ts
sendAccountExistsEmail(userId, userEmail): Promise<boolean>;
```

#174 SR10: the notice to an address that has an account.

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `userId` | `number` |
| `userEmail` | `string` |

###### Returns

`Promise`\<`boolean`\>

##### sendCommentEmail()

```ts
sendCommentEmail(
   userId, 
   userEmail, 
   commenterName, 
   taskTitle, 
   commentExcerpt
): Promise<boolean>;
```

The mail for a new comment on a task the user is involved in (#161).

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `userId` | `number` |
| `userEmail` | `string` |
| `commenterName` | `string` |
| `taskTitle` | `string` |
| `commentExcerpt` | `string` |

###### Returns

`Promise`\<`boolean`\>

##### sendDeadlineEmail()

```ts
sendDeadlineEmail(
   userId, 
   userEmail, 
   taskTitle, 
   deadline
): Promise<boolean>;
```

The mail for a task that is due or overdue (T46).

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `userId` | `number` |
| `userEmail` | `string` |
| `taskTitle` | `string` |
| `deadline` | `Date` |

###### Returns

`Promise`\<`boolean`\>

##### sendDigestEmail()

```ts
sendDigestEmail(
   userId, 
   userEmail, 
   period, 
   digest
): Promise<boolean>;
```

The daily or weekly digest of the unread notifications (#161).

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `userId` | `number` |
| `userEmail` | `string` |
| `period` | [`DigestFrequency`](../domain/digest.md#digestfrequency) |
| `digest` | \{ `sections`: [`DigestSection`](../domain/digest.md#digestsection)[]; `total`: `number`; \} |
| `digest.sections` | [`DigestSection`](../domain/digest.md#digestsection)[] |
| `digest.total` | `number` |

###### Returns

`Promise`\<`boolean`\>

##### sendEmailConfirmation()

```ts
sendEmailConfirmation(
   userId, 
   userEmail, 
   link
): Promise<boolean>;
```

#174 SR10: the confirmation link, at most one every 5 minutes.

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `userId` | `number` |
| `userEmail` | `string` |
| `link` | `string` |

###### Returns

`Promise`\<`boolean`\>

##### sendMentionEmail()

```ts
sendMentionEmail(
   mentionedUserId, 
   mentionedUserEmail, 
   mentionerName, 
   taskTitle, 
   commentExcerpt
): Promise<boolean>;
```

The mail for an `@mention` in a comment (T09).

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `mentionedUserId` | `number` |
| `mentionedUserEmail` | `string` |
| `mentionerName` | `string` |
| `taskTitle` | `string` |
| `commentExcerpt` | `string` |

###### Returns

`Promise`\<`boolean`\>

###### Overrides

[`MentionMailer`](mention-mailer.md#abstract-mentionmailer).[`sendMentionEmail`](mention-mailer.md#sendmentionemail)

##### sendPasswordResetEmail()

```ts
sendPasswordResetEmail(
   userId, 
   userEmail, 
   link
): Promise<boolean>;
```

The password-reset link (T52, M13). Valid 30 minutes and only until the
password has changed. At most one per account every 5 minutes, so the
public forgot-password endpoint can't flood an inbox.

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `userId` | `number` |
| `userEmail` | `string` |
| `link` | `string` |

###### Returns

`Promise`\<`boolean`\>
