---
description: "contexts/identity-access/application/ports/password-reset-mailer in EffSync's backend code: its exports and their doc comments."
---

# contexts/identity-access/application/ports/password-reset-mailer

## Classes

### `abstract` PasswordResetMailer

Sends the reset link (T52). identity-access defines the port; the e-mail
module implements it (EmailPasswordResetMailer) until M23 moves e-mail into
the notifications context.

#### Extended by

- [`PasswordResetMail`](../../../notifications/application/password-reset-mail.md#passwordresetmail)

#### Constructors

##### Constructor

```ts
new PasswordResetMailer(): PasswordResetMailer;
```

###### Returns

[`PasswordResetMailer`](#abstract-passwordresetmailer)

#### Methods

##### sendResetLink()

```ts
abstract sendResetLink(user, token): Promise<void>;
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
