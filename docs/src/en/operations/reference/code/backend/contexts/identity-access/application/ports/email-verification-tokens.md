---
description: "contexts/identity-access/application/ports/email-verification-tokens in EffSync's backend code: its exports and their doc comments."
---

# contexts/identity-access/application/ports/email-verification-tokens

## Classes

### `abstract` EmailVerificationTokens

The link that confirms a registered e-mail address (#174 SR10, decision
S8): signed with a key that contains the address, so it stops working
once the address has changed. Port; the JWT implementation is in
infrastructure.

#### Extended by

- [`JwtEmailVerificationTokens`](../../infrastructure/security/jwt-email-verification-tokens.md#jwtemailverificationtokens)

#### Constructors

##### Constructor

```ts
new EmailVerificationTokens(): EmailVerificationTokens;
```

###### Returns

[`EmailVerificationTokens`](#abstract-emailverificationtokens)

#### Methods

##### sign()

```ts
abstract sign(userId, email): string;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `userId` | `number` |
| `email` | `string` |

###### Returns

`string`

##### subjectOf()

```ts
abstract subjectOf(token): number | null;
```

The user id of a confirmation token, unverified; null for any other token.

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `token` | `string` |

###### Returns

`number` \| `null`

##### verify()

```ts
abstract verify(token, email): boolean;
```

Whether the token is valid for this address and not expired.

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `token` | `string` |
| `email` | `string` |

###### Returns

`boolean`
