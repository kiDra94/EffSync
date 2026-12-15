---
description: "contexts/identity-access/application/auth.service in EffSync's backend code: its exports and their doc comments."
---

# contexts/identity-access/application/auth.service

## Classes

### AuthService

Sign-in: checks a password or a Google account, gives a new account its
default role, issues the access token, and sets a new password.

#### Constructors

##### Constructor

```ts
new AuthService(
   users, 
   jwtService, 
   refreshTokens, 
   twoFactor, 
   unitOfWork, 
   realtime, 
   attempts
): AuthService;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `users` | [`UserRepository`](ports/user.repository.md#abstract-userrepository) |
| `jwtService` | `JwtService` |
| `refreshTokens` | [`RefreshTokenRepository`](ports/refresh-token.repository.md#abstract-refreshtokenrepository) |
| `twoFactor` | [`TwoFactorRepository`](ports/two-factor.repository.md#abstract-twofactorrepository) |
| `unitOfWork` | [`UnitOfWork`](../../../shared/application/unit-of-work.md#abstract-unitofwork) |
| `realtime` | [`RealtimeSessions`](../../../shared/application/realtime.md#abstract-realtimesessions) |
| `attempts` | [`LoginAttempts`](login-attempts.md#loginattempts) |

###### Returns

[`AuthService`](#authservice)

#### Methods

##### assignDefaultRole()

```ts
assignDefaultRole(userId): Promise<void>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `userId` | `number` |

###### Returns

`Promise`\<`void`\>

##### issueToken()

```ts
issueToken(user, sessionId): object;
```

Issues the app token of a session (#174 SR6: `sid`) for a user with roles.

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `user` | `object` & `object` |
| `sessionId` | `string` |

###### Returns

`object`

| Name | Type | Default value |
| ------ | ------ | ------ |
| `role` | `string` \| `undefined` | `primaryRole` |
| `token` | `string` | - |
| `user_roles` | (`object` & `object`)[] | - |

##### issueTokenFor()

```ts
issueTokenFor(userId, sessionId): Promise<{
  role: string | undefined;
  token: string;
  user_roles: (object & object)[];
}>;
```

The app token of a session, for a user by id (SessionService.signIn).

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `userId` | `number` |
| `sessionId` | `string` |

###### Returns

`Promise`\<\{
  `role`: `string` \| `undefined`;
  `token`: `string`;
  `user_roles`: (`object` & `object`)[];
\}\>

##### setNewPassword()

```ts
setNewPassword(userId, newPassword): Promise<{
}>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `userId` | `number` |
| `newPassword` | `string` |

###### Returns

`Promise`\<\{
\}\>

##### signInWithGoogle()

```ts
signInWithGoogle(profile): Promise<GoogleUser>;
```

Google sign-in (M13 step 5): the account linked to the Google id, else a
local account with the same verified e-mail (which gets linked if it has
no Google id yet, see linkByEmail), else a new user with the same
default role as register. An e-mail or username that another account already uses ends
in 409, not in a unique-constraint error.

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `profile` | `GoogleProfile` |

###### Returns

`Promise`\<[`GoogleUser`](#googleuser)\>

##### validateCredentials()

```ts
validateCredentials(identifier, password): Promise<object & object>;
```

Checks username-or-e-mail and password (T49); used by LocalStrategy.
The username is matched exactly first, then the e-mail address
case-insensitively, so the result is deterministic even if one account's
username equals another one's e-mail address.

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `identifier` | `string` |
| `password` | `string` |

###### Returns

`Promise`\<`object` & `object`\>

##### validateUser()

```ts
validateUser(userId): Promise<
  | {
}
| null>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `userId` | `number` |

###### Returns

`Promise`\<
  \| \{
\}
  \| `null`\>

## Interfaces

### GoogleUser

The user GoogleStrategy hands to the callback.

#### Properties

| Property | Type |
| ------ | ------ |
| <a id="property-role"></a> `role` | `string` |
| <a id="property-userid"></a> `userId` | `number` |
| <a id="property-username"></a> `username` | `string` |

***

### JwtPayload

The claims of an app token (signed in issueToken, read by JwtStrategy).

#### Properties

| Property | Type | Description |
| ------ | ------ | ------ |
| <a id="property-role-1"></a> `role?` | `string` | - |
| <a id="property-sid"></a> `sid?` | `string` | the session the token belongs to; a socket needs it (#174 SR6) |
| <a id="property-sub"></a> `sub` | `number` | - |
| <a id="property-username-1"></a> `username` | `string` | - |
