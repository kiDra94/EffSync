---
description: "contexts/identity-access/application/session.service in EffSync's backend code: its exports and their doc comments."
---

# contexts/identity-access/application/session.service

## Classes

### SessionService

Login sessions (T51, T123, decision Q8b). The refresh token is a random
value; only its SHA-256 hash is stored. Each refresh rotates it, and logout
revokes only the current session. #165: one sign-in keeps its session id,
start and expiry through every rotation, with its device as "Browser · System".

#### Constructors

##### Constructor

```ts
new SessionService(
   refreshTokens, 
   auth, 
   unitOfWork, 
   realtime
): SessionService;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `refreshTokens` | [`RefreshTokenRepository`](ports/refresh-token.repository.md#abstract-refreshtokenrepository) |
| `auth` | [`AuthService`](auth.service.md#authservice) |
| `unitOfWork` | [`UnitOfWork`](../../../shared/application/unit-of-work.md#abstract-unitofwork) |
| `realtime` | [`RealtimeSessions`](../../../shared/application/realtime.md#abstract-realtimesessions) |

###### Returns

[`SessionService`](#sessionservice)

#### Methods

##### deleteExpired()

```ts
deleteExpired(): Promise<number>;
```

Deletes expired sessions (revoked or not); returns how many.

###### Returns

`Promise`\<`number`\>

##### list()

```ts
list(userId, refreshToken): Promise<SessionView[]>;
```

#165: the user's active sessions; the one of `refreshToken` is marked current.

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `userId` | `number` |
| `refreshToken` | `string` \| `undefined` |

###### Returns

`Promise`\<[`SessionView`](#sessionview)[]\>

##### logout()

```ts
logout(refreshToken): Promise<void>;
```

Ends the session; an unknown token is ignored. #165 review: by the
session, so a cookie another tab just rotated still signs this one out.

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `refreshToken` | `string` |

###### Returns

`Promise`\<`void`\>

##### refresh()

```ts
refresh(refreshToken, userAgent?): Promise<{
  refreshToken: string;
  token: string;
}>;
```

Swaps a refresh token for a new access token and a new refresh token.

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `refreshToken` | `string` |
| `userAgent?` | `unknown` |

###### Returns

`Promise`\<\{
  `refreshToken`: `string`;
  `token`: `string`;
\}\>

##### revoke()

```ts
revoke(userId, sessionId): Promise<void>;
```

#165: signs one of the user's sessions out; 404 for an unknown or someone else's.

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `userId` | `number` |
| `sessionId` | `string` |

###### Returns

`Promise`\<`void`\>

##### signIn()

```ts
signIn(userId, userAgent?): Promise<{
  access: {
     role: string | undefined;
     token: string;
     user_roles: (object & object)[];
  };
  refreshToken: string;
}>;
```

Signs the user in: the session's access token, then the session with
its refresh token. The access token carries the session's id (#174 SR6),
and it comes first: if it fails, no session is left behind.

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `userId` | `number` |
| `userAgent?` | `unknown` |

###### Returns

`Promise`\<\{
  `access`: \{
     `role`: `string` \| `undefined`;
     `token`: `string`;
     `user_roles`: (`object` & `object`)[];
  \};
  `refreshToken`: `string`;
\}\>

##### start()

```ts
start(userId, userAgent?): Promise<string>;
```

Opens a session for the user and returns its refresh token.

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `userId` | `number` |
| `userAgent?` | `unknown` |

###### Returns

`Promise`\<`string`\>

## Interfaces

### SessionView

#165: a session as the profile shows it; the token's hash stays inside.

#### Properties

| Property | Type | Description |
| ------ | ------ | ------ |
| <a id="property-created-at"></a> `created_at` | `Date` | - |
| <a id="property-current"></a> `current` | `boolean` | the session of the cookie this request came with ("dieses Gerät") |
| <a id="property-device"></a> `device` | `string` \| `null` | - |
| <a id="property-id"></a> `id` | `string` | - |
| <a id="property-last-used-at"></a> `last_used_at` | `Date` | - |

## Variables

### REFRESH\_TOKEN\_TTL\_MS

```ts
const REFRESH_TOKEN_TTL_MS: number;
```

Refresh tokens live 7 days (T51, NFA-06); access tokens 15 minutes (jwt.config.ts).
