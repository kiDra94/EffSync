---
description: "contexts/identity-access/presentation/dto/two-factor.dto in EffSync's backend code: its exports and their doc comments."
---

# contexts/identity-access/presentation/dto/two-factor.dto

## Classes

### TwoFactorCodeDto

The 6-digit code of the authenticator app (M32).

#### Extended by

- [`VerifyTwoFactorDto`](#verifytwofactordto)

#### Constructors

##### Constructor

```ts
new TwoFactorCodeDto(): TwoFactorCodeDto;
```

###### Returns

[`TwoFactorCodeDto`](#twofactorcodedto)

#### Properties

| Property | Type | Description |
| ------ | ------ | ------ |
| <a id="property-code"></a> `code` | `string` | The current 6-digit code of the authenticator app. |

***

### VerifyTwoFactorDto

The login's second step (UC-01b): the challenge from /auth/login and the code.

#### Extends

- [`TwoFactorCodeDto`](#twofactorcodedto)

#### Constructors

##### Constructor

```ts
new VerifyTwoFactorDto(): VerifyTwoFactorDto;
```

###### Returns

[`VerifyTwoFactorDto`](#verifytwofactordto)

###### Inherited from

[`TwoFactorCodeDto`](#twofactorcodedto).[`constructor`](#constructor)

#### Properties

| Property | Type | Description | Inherited from |
| ------ | ------ | ------ | ------ |
| <a id="property-challenge-token"></a> `challenge_token` | `string` | The challenge token that POST /api/auth/login returned instead of a session. | - |
| <a id="property-code-1"></a> `code` | `string` | The current 6-digit code of the authenticator app. | [`TwoFactorCodeDto`](#twofactorcodedto).[`code`](#property-code) |
