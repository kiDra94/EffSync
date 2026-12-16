---
description: "contexts/identity-access/infrastructure/security/jwt-reset-tokens in EffSync's backend code: its exports and their doc comments."
---

# contexts/identity-access/infrastructure/security/jwt-reset-tokens

## Classes

### JwtResetTokens

Reset tokens as JWTs (decision Q8a): purpose "reset", 30 minutes, signed
with JWT_SECRET plus the password hash. JwtStrategy verifies with
JWT_SECRET alone, so a reset token is never accepted as an access token:
the ":reset:" part keeps the key different even without a password hash
(Google-only accounts).

#### Extends

- [`ResetTokens`](../../application/ports/reset-tokens.md#abstract-resettokens)

#### Constructors

##### Constructor

```ts
new JwtResetTokens(jwt, config): JwtResetTokens;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `jwt` | `JwtService` |
| `config` | `ConfigService` |

###### Returns

[`JwtResetTokens`](#jwtresettokens)

###### Overrides

[`ResetTokens`](../../application/ports/reset-tokens.md#abstract-resettokens).[`constructor`](../../application/ports/reset-tokens.md#constructor)

#### Methods

##### sign()

```ts
sign(userId, passwordHash): string;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `userId` | `number` |
| `passwordHash` | `string` |

###### Returns

`string`

###### Overrides

[`ResetTokens`](../../application/ports/reset-tokens.md#abstract-resettokens).[`sign`](../../application/ports/reset-tokens.md#sign)

##### subjectOf()

```ts
subjectOf(token): number | null;
```

The user id of a reset token, unverified; null for any other token.

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `token` | `string` |

###### Returns

`number` \| `null`

###### Overrides

[`ResetTokens`](../../application/ports/reset-tokens.md#abstract-resettokens).[`subjectOf`](../../application/ports/reset-tokens.md#subjectof)

##### verify()

```ts
verify(token, passwordHash): boolean;
```

Whether the reset token is valid for this password hash and not expired.

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `token` | `string` |
| `passwordHash` | `string` |

###### Returns

`boolean`

###### Overrides

[`ResetTokens`](../../application/ports/reset-tokens.md#abstract-resettokens).[`verify`](../../application/ports/reset-tokens.md#verify)

## Variables

### RESET\_TOKEN\_TTL

```ts
const RESET_TOKEN_TTL: "30m" = "30m";
```

How long a password reset link holds.
