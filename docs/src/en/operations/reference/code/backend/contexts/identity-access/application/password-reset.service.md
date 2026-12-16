---
description: "contexts/identity-access/application/password-reset.service in EffSync's backend code: its exports and their doc comments."
---

# contexts/identity-access/application/password-reset.service

## Classes

### PasswordResetService

Password reset by e-mail (T52, decision Q8a) and the password change itself.

#### Constructors

##### Constructor

```ts
new PasswordResetService(
   users, 
   tokens, 
   mailer, 
   refreshTokens, 
   auth, 
   unitOfWork, 
   realtime
): PasswordResetService;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `users` | [`UserRepository`](ports/user.repository.md#abstract-userrepository) |
| `tokens` | [`ResetTokens`](ports/reset-tokens.md#abstract-resettokens) |
| `mailer` | [`PasswordResetMailer`](ports/password-reset-mailer.md#abstract-passwordresetmailer) |
| `refreshTokens` | [`RefreshTokenRepository`](ports/refresh-token.repository.md#abstract-refreshtokenrepository) |
| `auth` | [`AuthService`](auth.service.md#authservice) |
| `unitOfWork` | [`UnitOfWork`](../../../shared/application/unit-of-work.md#abstract-unitofwork) |
| `realtime` | [`RealtimeSessions`](../../../shared/application/realtime.md#abstract-realtimesessions) |

###### Returns

[`PasswordResetService`](#passwordresetservice)

#### Methods

##### changeOwnPassword()

```ts
changeOwnPassword(
   userId, 
   currentPassword, 
   newPassword
): Promise<void>;
```

The password change in the profile (T47, M27): only with the current
password; then as changePassword, all sessions end. 400 for a wrong
current password (a 401 would make the frontend try a token refresh).

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `userId` | `number` |
| `currentPassword` | `string` |
| `newPassword` | `string` |

###### Returns

`Promise`\<`void`\>

##### changePassword()

```ts
changePassword(userId, password): Promise<void>;
```

Sets the new password and ends all of the user's sessions (M12, M13), in
one unit of work: a failed revoke rolls the password change back.
Access tokens issued before stay valid for HTTP until they expire (15
minutes); the live sockets end at once and can't reconnect (#174 SR6).

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `userId` | `number` |
| `password` | `string` |

###### Returns

`Promise`\<`void`\>

##### requestReset()

```ts
requestReset(email): Promise<void>;
```

Mails a reset link if an account has this address. The caller always
answers the same, and the mail is not awaited, so neither the answer nor
its timing reveals whether the address exists.

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `email` | `string` |

###### Returns

`Promise`\<`void`\>

##### tokenFor()

```ts
tokenFor(userId): Promise<string>;
```

A reset token for a user who proved themselves another way: the Google
reset path (review M32). It only sets the password, so it opens no
session and skips no 2FA.

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `userId` | `number` |

###### Returns

`Promise`\<`string`\>

##### userIdForResetToken()

```ts
userIdForResetToken(token): Promise<number | null>;
```

The user a reset token belongs to; null if the token is no reset token
(e.g. an access token). A used, expired or forged reset token gets 401.

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `token` | `string` |

###### Returns

`Promise`\<`number` \| `null`\>
