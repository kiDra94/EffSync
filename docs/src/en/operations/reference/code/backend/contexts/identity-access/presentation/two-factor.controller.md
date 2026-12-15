---
description: "contexts/identity-access/presentation/two-factor.controller in EffSync's backend code: its exports and their doc comments."
---

# contexts/identity-access/presentation/two-factor.controller

## Classes

### TwoFactorController

Two-factor authentication (T31, FA-06, UC-01b, decision Q8d, M32): the
user sets it up in the profile; /auth/login then answers with a
challenge, and /auth/2fa/verify turns it and the code into the tokens.

#### Constructors

##### Constructor

```ts
new TwoFactorController(
   twoFactor, 
   auth, 
   sessions
): TwoFactorController;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `twoFactor` | [`TwoFactorService`](../application/two-factor.service.md#twofactorservice) |
| `auth` | [`AuthService`](../application/auth.service.md#authservice) |
| `sessions` | [`SessionService`](../application/session.service.md#sessionservice) |

###### Returns

[`TwoFactorController`](#twofactorcontroller)

#### Methods

##### disable()

```ts
disable(req, body): Promise<void>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `req` | [`AuthenticatedRequest`](security/authenticated-request.md#authenticatedrequest) |
| `body` | [`TwoFactorCodeDto`](dto/two-factor.dto.md#twofactorcodedto) |

###### Returns

`Promise`\<`void`\>

##### enable()

```ts
enable(req, body): Promise<void>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `req` | [`AuthenticatedRequest`](security/authenticated-request.md#authenticatedrequest) |
| `body` | [`TwoFactorCodeDto`](dto/two-factor.dto.md#twofactorcodedto) |

###### Returns

`Promise`\<`void`\>

##### setup()

```ts
setup(req): Promise<{
  otpauth_url: string;
  qr_code: string;
  secret: string;
}>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `req` | [`AuthenticatedRequest`](security/authenticated-request.md#authenticatedrequest) |

###### Returns

`Promise`\<\{
  `otpauth_url`: `string`;
  `qr_code`: `string`;
  `secret`: `string`;
\}\>

##### status()

```ts
status(req): Promise<{
  enabled: boolean;
}>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `req` | [`AuthenticatedRequest`](security/authenticated-request.md#authenticatedrequest) |

###### Returns

`Promise`\<\{
  `enabled`: `boolean`;
\}\>

##### verify()

```ts
verify(
   req, 
   body, 
   res
): Promise<{
  role: string | undefined;
  token: string;
  user_roles: (object & object)[];
}>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `req` | `Request` |
| `body` | [`VerifyTwoFactorDto`](dto/two-factor.dto.md#verifytwofactordto) |
| `res` | `Response` |

###### Returns

`Promise`\<\{
  `role`: `string` \| `undefined`;
  `token`: `string`;
  `user_roles`: (`object` & `object`)[];
\}\>
