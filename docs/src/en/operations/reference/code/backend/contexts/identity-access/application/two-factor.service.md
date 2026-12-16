---
description: "contexts/identity-access/application/two-factor.service in EffSync's backend code: its exports and their doc comments."
---

# contexts/identity-access/application/two-factor.service

## Classes

### TwoFactorService

Two-factor sign-in with an authenticator app: set up, switch on and off,
reset by an administrator, and the login's second step.

#### Constructors

##### Constructor

```ts
new TwoFactorService(
   twoFactor, 
   totp, 
   cipher, 
   challenges, 
   users, 
   refreshTokens, 
   realtime
): TwoFactorService;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `twoFactor` | [`TwoFactorRepository`](ports/two-factor.repository.md#abstract-twofactorrepository) |
| `totp` | [`Totp`](ports/totp.md#abstract-totp) |
| `cipher` | [`SecretCipher`](ports/secret-cipher.md#abstract-secretcipher) |
| `challenges` | [`TwoFactorChallenges`](ports/two-factor-challenges.md#abstract-twofactorchallenges) |
| `users` | [`UserRepository`](ports/user.repository.md#abstract-userrepository) |
| `refreshTokens` | [`RefreshTokenRepository`](ports/refresh-token.repository.md#abstract-refreshtokenrepository) |
| `realtime` | [`RealtimeSessions`](../../../shared/application/realtime.md#abstract-realtimesessions) |

###### Returns

[`TwoFactorService`](#twofactorservice)

#### Methods

##### challenge()

```ts
challenge(userId): string;
```

After the password: what the client sends back with the code.

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `userId` | `number` |

###### Returns

`string`

##### disable()

```ts
disable(userId, code): Promise<void>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `userId` | `number` |
| `code` | `string` |

###### Returns

`Promise`\<`void`\>

##### enable()

```ts
enable(userId, code): Promise<void>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `userId` | `number` |
| `code` | `string` |

###### Returns

`Promise`\<`void`\>

##### isEnabled()

```ts
isEnabled(userId): Promise<boolean>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `userId` | `number` |

###### Returns

`Promise`\<`boolean`\>

##### reset()

```ts
reset(userId, actingUserId): Promise<void>;
```

The admin reset (decision Q8d): the user signs in with the password
alone. A Superuser's only by a Superuser (#174 SR9, L1).

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `userId` | `number` |
| `actingUserId` | `number` |

###### Returns

`Promise`\<`void`\>

##### setup()

```ts
setup(userId, accountName): Promise<{
  otpauth_url: string;
  qr_code: string;
  secret: string;
}>;
```

A new secret, pending until enable() gets its first code.

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `userId` | `number` |
| `accountName` | `string` |

###### Returns

`Promise`\<\{
  `otpauth_url`: `string`;
  `qr_code`: `string`;
  `secret`: `string`;
\}\>

##### status()

```ts
status(userId): Promise<{
  enabled: boolean;
}>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `userId` | `number` |

###### Returns

`Promise`\<\{
  `enabled`: `boolean`;
\}\>

##### verifyLogin()

```ts
verifyLogin(challengeToken, code): Promise<number>;
```

The login's second step: the user, or 401 (UC-01b).

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `challengeToken` | `string` |
| `code` | `string` |

###### Returns

`Promise`\<`number`\>
