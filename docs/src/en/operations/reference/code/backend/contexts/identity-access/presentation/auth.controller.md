---
description: "contexts/identity-access/presentation/auth.controller in EffSync's backend code: its exports and their doc comments."
---

# contexts/identity-access/presentation/auth.controller

## Classes

### AuthController

The routes of /api/auth: register, confirm the e-mail, sign in with a
password or Google, two-factor, refresh, sign out, and the password routes.

#### Constructors

##### Constructor

```ts
new AuthController(
   authService, 
   sessions, 
   passwordReset, 
   twoFactor, 
   registration
): AuthController;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `authService` | [`AuthService`](../application/auth.service.md#authservice) |
| `sessions` | [`SessionService`](../application/session.service.md#sessionservice) |
| `passwordReset` | [`PasswordResetService`](../application/password-reset.service.md#passwordresetservice) |
| `twoFactor` | [`TwoFactorService`](../application/two-factor.service.md#twofactorservice) |
| `registration` | [`RegistrationService`](../application/registration.service.md#registrationservice) |

###### Returns

[`AuthController`](#authcontroller)

#### Methods

##### changePassword()

```ts
changePassword(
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
| `req` | [`AuthenticatedRequest`](security/authenticated-request.md#authenticatedrequest) & `Pick`\<`Request`\<`ParamsDictionary`, `any`, `any`, `ParsedQs`, `Record`\<`string`, `any`\>\>, `"headers"`\> |
| `body` | [`ChangePasswordDto`](dto/change-password.dto.md#changepassworddto) |
| `res` | `Response` |

###### Returns

`Promise`\<\{
  `role`: `string` \| `undefined`;
  `token`: `string`;
  `user_roles`: (`object` & `object`)[];
\}\>

##### forgotPassword()

```ts
forgotPassword(body): Promise<void>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `body` | [`ForgotPasswordDto`](dto/forgot-password.dto.md#forgotpassworddto) |

###### Returns

`Promise`\<`void`\>

##### getProfile()

```ts
getProfile(req): AuthenticatedUser;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `req` | [`AuthenticatedRequest`](security/authenticated-request.md#authenticatedrequest) |

###### Returns

[`AuthenticatedUser`](../application/authenticated-user.md#authenticateduser)

##### googleAuth()

```ts
googleAuth(): Promise<void>;
```

###### Returns

`Promise`\<`void`\>

##### googleAuthCallback()

```ts
googleAuthCallback(req, res): Promise<void>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `req` | `Request`\<`ParamsDictionary`, `any`, `any`, `ParsedQs`, `Record`\<`string`, `any`\>\> & `object` & `object` |
| `res` | `Response` |

###### Returns

`Promise`\<`void`\>

##### googleResetPassword()

```ts
googleResetPassword(): Promise<void>;
```

###### Returns

`Promise`\<`void`\>

##### login()

```ts
login(
   req, 
   _credentials, 
   res
): Promise<
  | {
  role: string | undefined;
  token: string;
  user_roles: (object & object)[];
}
  | {
  challenge_token: string;
  two_factor_required: boolean;
}>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `req` | `Pick`\<`Request`\<`ParamsDictionary`, `any`, `any`, `ParsedQs`, `Record`\<`string`, `any`\>\>, `"headers"`\> & `object` |
| `_credentials` | [`LoginDto`](dto/login.dto.md#logindto) |
| `res` | `Response` |

###### Returns

`Promise`\<
  \| \{
  `role`: `string` \| `undefined`;
  `token`: `string`;
  `user_roles`: (`object` & `object`)[];
\}
  \| \{
  `challenge_token`: `string`;
  `two_factor_required`: `boolean`;
\}\>

##### logout()

```ts
logout(req, res): Promise<void>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `req` | `Request` |
| `res` | `Response` |

###### Returns

`Promise`\<`void`\>

##### refresh()

```ts
refresh(req, res): Promise<{
  token: string;
}>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `req` | `Request` |
| `res` | `Response` |

###### Returns

`Promise`\<\{
  `token`: `string`;
\}\>

##### register()

```ts
register(dto): Promise<{
  message: string;
}>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `dto` | [`CreateUserDto`](dto/create-user.dto.md#createuserdto) |

###### Returns

`Promise`\<\{
  `message`: `string`;
\}\>

##### setNewPassword()

```ts
setNewPassword(req, body): Promise<{
  message: string;
}>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `req` | [`PasswordChangeRequest`](security/password-change.guard.md#passwordchangerequest) |
| `body` | [`NewPasswordDto`](dto/new-password.dto.md#newpassworddto) |

###### Returns

`Promise`\<\{
  `message`: `string`;
\}\>

##### verifyEmail()

```ts
verifyEmail(body): Promise<void>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `body` | [`VerifyEmailDto`](dto/verify-email.dto.md#verifyemaildto) |

###### Returns

`Promise`\<`void`\>
