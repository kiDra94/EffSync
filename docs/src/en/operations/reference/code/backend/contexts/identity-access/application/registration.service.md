---
description: "contexts/identity-access/application/registration.service in EffSync's backend code: its exports and their doc comments."
---

# contexts/identity-access/application/registration.service

## Classes

### RegistrationService

Registration with e-mail confirmation (#174 SR10, L3, decision S8). The
answer is the same whether the address is free or not, so registration
doesn't reveal accounts any more than login and forgot-password do:
- a free address: the account is created unconfirmed and gets the link;
- a taken address: its owner gets a notice, and nothing is created.
A taken username stays a 409: usernames are visible in the app anyway.

#### Constructors

##### Constructor

```ts
new RegistrationService(
   users, 
   auth, 
   tokens, 
   mailer
): RegistrationService;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `users` | [`UserRepository`](ports/user.repository.md#abstract-userrepository) |
| `auth` | [`AuthService`](auth.service.md#authservice) |
| `tokens` | [`EmailVerificationTokens`](ports/email-verification-tokens.md#abstract-emailverificationtokens) |
| `mailer` | [`RegistrationMailer`](ports/registration-mailer.md#abstract-registrationmailer) |

###### Returns

[`RegistrationService`](#registrationservice)

#### Methods

##### assertConfirmed()

```ts
assertConfirmed(user): void;
```

The login's check after the password: an unconfirmed account gets the
link again (at most one every 5 minutes, EmailService) and a 403 with
its own code, which the login page explains.

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `user` | \{ `email`: `string`; `email_verified_at`: `Date` \| `null`; `user_id`: `number`; \} |
| `user.email` | `string` |
| `user.email_verified_at` | `Date` \| `null` |
| `user.user_id` | `number` |

###### Returns

`void`

##### register()

```ts
register(input): Promise<void>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `input` | [`CreateUserInput`](user-inputs.md#createuserinput) |

###### Returns

`Promise`\<`void`\>

##### verifyEmail()

```ts
verifyEmail(token): Promise<void>;
```

Confirms the address of the token's account; a used link stays valid.

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `token` | `string` |

###### Returns

`Promise`\<`void`\>

## Variables

### REGISTRATION\_ACCEPTED

```ts
const REGISTRATION_ACCEPTED: object;
```

The answer to every registration that isn't refused (#174 SR10).

#### Type Declaration

| Name | Type | Default value |
| ------ | ------ | ------ |
| <a id="property-message"></a> `message` | `string` | `"Fast geschafft: Wir haben dir eine E-Mail geschickt. Bestätige darin deine Adresse, dann kannst du dich anmelden."` |
