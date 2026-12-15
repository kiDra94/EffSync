---
description: "contexts/identity-access/infrastructure/security/jwt-two-factor-challenges in EffSync's backend code: its exports and their doc comments."
---

# contexts/identity-access/infrastructure/security/jwt-two-factor-challenges

## Classes

### JwtTwoFactorChallenges

The 2FA challenge as a JWT (M32): purpose "2fa", 5 minutes, signed with
JWT_SECRET plus ":2fa", so JwtStrategy, which verifies with JWT_SECRET
alone, never accepts it as an access token (as the reset tokens, Q8a).

#### Extends

- [`TwoFactorChallenges`](../../application/ports/two-factor-challenges.md#abstract-twofactorchallenges)

#### Constructors

##### Constructor

```ts
new JwtTwoFactorChallenges(jwt, config): JwtTwoFactorChallenges;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `jwt` | `JwtService` |
| `config` | `ConfigService` |

###### Returns

[`JwtTwoFactorChallenges`](#jwttwofactorchallenges)

###### Overrides

[`TwoFactorChallenges`](../../application/ports/two-factor-challenges.md#abstract-twofactorchallenges).[`constructor`](../../application/ports/two-factor-challenges.md#constructor)

#### Methods

##### sign()

```ts
sign(userId): string;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `userId` | `number` |

###### Returns

`string`

###### Overrides

[`TwoFactorChallenges`](../../application/ports/two-factor-challenges.md#abstract-twofactorchallenges).[`sign`](../../application/ports/two-factor-challenges.md#sign)

##### verify()

```ts
verify(token): number | null;
```

The user, or null for an invalid or expired challenge.

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `token` | `string` |

###### Returns

`number` \| `null`

###### Overrides

[`TwoFactorChallenges`](../../application/ports/two-factor-challenges.md#abstract-twofactorchallenges).[`verify`](../../application/ports/two-factor-challenges.md#verify)
