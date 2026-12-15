---
description: "contexts/notifications/application/password-reset-mail in EffSync's backend code: its exports and their doc comments."
---

# contexts/notifications/application/password-reset-mail

## Classes

### PasswordResetMail

identity-access's PasswordResetMailer (M13), in notifications since M23.
The token travels in the URL fragment (decision Q9), which never reaches a
server log.

#### Extends

- [`PasswordResetMailer`](../../identity-access/application/ports/password-reset-mailer.md#abstract-passwordresetmailer)

#### Constructors

##### Constructor

```ts
new PasswordResetMail(email): PasswordResetMail;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `email` | [`EmailService`](email.service.md#emailservice) |

###### Returns

[`PasswordResetMail`](#passwordresetmail)

###### Overrides

[`PasswordResetMailer`](../../identity-access/application/ports/password-reset-mailer.md#abstract-passwordresetmailer).[`constructor`](../../identity-access/application/ports/password-reset-mailer.md#constructor)

#### Methods

##### sendResetLink()

```ts
sendResetLink(user, token): Promise<void>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `user` | \{ `email`: `string`; `user_id`: `number`; \} |
| `user.email` | `string` |
| `user.user_id` | `number` |
| `token` | `string` |

###### Returns

`Promise`\<`void`\>

###### Overrides

[`PasswordResetMailer`](../../identity-access/application/ports/password-reset-mailer.md#abstract-passwordresetmailer).[`sendResetLink`](../../identity-access/application/ports/password-reset-mailer.md#sendresetlink)
