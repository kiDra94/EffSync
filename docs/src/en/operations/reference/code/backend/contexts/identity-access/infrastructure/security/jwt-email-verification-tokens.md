---
description: "contexts/identity-access/infrastructure/security/jwt-email-verification-tokens in EffSync's backend code: its exports and their doc comments."
---

# contexts/identity-access/infrastructure/security/jwt-email-verification-tokens

## Classes

### JwtEmailVerificationTokens

Confirmation tokens as JWTs (#174 SR10): purpose "verify-email", 24 hours,
signed with JWT_SECRET plus the address. The ":verify-email:" part keeps
the key apart from access and reset tokens, so neither is accepted for
the other.

#### Extends

- [`EmailVerificationTokens`](../../application/ports/email-verification-tokens.md#abstract-emailverificationtokens)

#### Constructors

##### Constructor

```ts
new JwtEmailVerificationTokens(jwt, config): JwtEmailVerificationTokens;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `jwt` | `JwtService` |
| `config` | `ConfigService` |

###### Returns

[`JwtEmailVerificationTokens`](#jwtemailverificationtokens)

###### Overrides

[`EmailVerificationTokens`](../../application/ports/email-verification-tokens.md#abstract-emailverificationtokens).[`constructor`](../../application/ports/email-verification-tokens.md#constructor)

#### Methods

##### sign()

```ts
sign(userId, email): string;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `userId` | `number` |
| `email` | `string` |

###### Returns

`string`

###### Overrides

[`EmailVerificationTokens`](../../application/ports/email-verification-tokens.md#abstract-emailverificationtokens).[`sign`](../../application/ports/email-verification-tokens.md#sign)

##### subjectOf()

```ts
subjectOf(token): number | null;
```

The user id of a confirmation token, unverified; null for any other token.

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `token` | `string` |

###### Returns

`number` \| `null`

###### Overrides

[`EmailVerificationTokens`](../../application/ports/email-verification-tokens.md#abstract-emailverificationtokens).[`subjectOf`](../../application/ports/email-verification-tokens.md#subjectof)

##### verify()

```ts
verify(token, email): boolean;
```

Whether the token is valid for this address and not expired.

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `token` | `string` |
| `email` | `string` |

###### Returns

`boolean`

###### Overrides

[`EmailVerificationTokens`](../../application/ports/email-verification-tokens.md#abstract-emailverificationtokens).[`verify`](../../application/ports/email-verification-tokens.md#verify)
