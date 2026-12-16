---
description: "contexts/identity-access/application/ports/registration-mailer in EffSync's backend code: its exports and their doc comments."
---

# contexts/identity-access/application/ports/registration-mailer

## Classes

### `abstract` RegistrationMailer

The mails of the registration (#174 SR10, decision S8): the confirmation
link for a new account, and a notice to the owner when someone registers
with an address that already has an account. identity-access defines the
port; notifications implements it (RegistrationMail).

#### Extended by

- [`RegistrationMail`](../../../notifications/application/registration-mail.md#registrationmail)

#### Constructors

##### Constructor

```ts
new RegistrationMailer(): RegistrationMailer;
```

###### Returns

[`RegistrationMailer`](#abstract-registrationmailer)

#### Methods

##### sendAccountExists()

```ts
abstract sendAccountExists(user): Promise<void>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `user` | \{ `email`: `string`; `user_id`: `number`; \} |
| `user.email` | `string` |
| `user.user_id` | `number` |

###### Returns

`Promise`\<`void`\>

##### sendConfirmationLink()

```ts
abstract sendConfirmationLink(user, token): Promise<void>;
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
