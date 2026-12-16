---
description: "contexts/identity-access/application/ports/reset-tokens in EffSync's backend code: its exports and their doc comments."
---

# contexts/identity-access/application/ports/reset-tokens

## Classes

### `abstract` ResetTokens

Password-reset tokens (decision Q8a): signed with a key that contains the
user's current password hash, so a token stops working once the password
has changed. Port; the JWT implementation is in infrastructure.

#### Extended by

- [`JwtResetTokens`](../../infrastructure/security/jwt-reset-tokens.md#jwtresettokens)

#### Constructors

##### Constructor

```ts
new ResetTokens(): ResetTokens;
```

###### Returns

[`ResetTokens`](#abstract-resettokens)

#### Methods

##### sign()

```ts
abstract sign(userId, passwordHash): string;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `userId` | `number` |
| `passwordHash` | `string` |

###### Returns

`string`

##### subjectOf()

```ts
abstract subjectOf(token): number | null;
```

The user id of a reset token, unverified; null for any other token.

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `token` | `string` |

###### Returns

`number` \| `null`

##### verify()

```ts
abstract verify(token, passwordHash): boolean;
```

Whether the reset token is valid for this password hash and not expired.

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `token` | `string` |
| `passwordHash` | `string` |

###### Returns

`boolean`
