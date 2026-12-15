---
description: "contexts/notifications/application/registration-mail in EffSync's backend code: its exports and their doc comments."
---

# contexts/notifications/application/registration-mail

## Classes

### RegistrationMail

identity-access's RegistrationMailer (#174 SR10); the token in the fragment.

#### Extends

- [`RegistrationMailer`](../../identity-access/application/ports/registration-mailer.md#abstract-registrationmailer)

#### Constructors

##### Constructor

```ts
new RegistrationMail(email): RegistrationMail;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `email` | [`EmailService`](email.service.md#emailservice) |

###### Returns

[`RegistrationMail`](#registrationmail)

###### Overrides

[`RegistrationMailer`](../../identity-access/application/ports/registration-mailer.md#abstract-registrationmailer).[`constructor`](../../identity-access/application/ports/registration-mailer.md#constructor)

#### Methods

##### sendAccountExists()

```ts
sendAccountExists(user): Promise<void>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `user` | \{ `email`: `string`; `user_id`: `number`; \} |
| `user.email` | `string` |
| `user.user_id` | `number` |

###### Returns

`Promise`\<`void`\>

###### Overrides

[`RegistrationMailer`](../../identity-access/application/ports/registration-mailer.md#abstract-registrationmailer).[`sendAccountExists`](../../identity-access/application/ports/registration-mailer.md#sendaccountexists)

##### sendConfirmationLink()

```ts
sendConfirmationLink(user, token): Promise<void>;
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

[`RegistrationMailer`](../../identity-access/application/ports/registration-mailer.md#abstract-registrationmailer).[`sendConfirmationLink`](../../identity-access/application/ports/registration-mailer.md#sendconfirmationlink)
