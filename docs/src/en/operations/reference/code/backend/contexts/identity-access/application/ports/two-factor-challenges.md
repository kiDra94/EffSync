---
description: "contexts/identity-access/application/ports/two-factor-challenges in EffSync's backend code: its exports and their doc comments."
---

# contexts/identity-access/application/ports/two-factor-challenges

## Classes

### `abstract` TwoFactorChallenges

The proof between the two login steps (UC-01b): the password was right,
the code is still missing. Never usable as an access token (port; JWT in
infrastructure).

#### Extended by

- [`JwtTwoFactorChallenges`](../../infrastructure/security/jwt-two-factor-challenges.md#jwttwofactorchallenges)

#### Constructors

##### Constructor

```ts
new TwoFactorChallenges(): TwoFactorChallenges;
```

###### Returns

[`TwoFactorChallenges`](#abstract-twofactorchallenges)

#### Methods

##### sign()

```ts
abstract sign(userId): string;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `userId` | `number` |

###### Returns

`string`

##### verify()

```ts
abstract verify(token): number | null;
```

The user, or null for an invalid or expired challenge.

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `token` | `string` |

###### Returns

`number` \| `null`
