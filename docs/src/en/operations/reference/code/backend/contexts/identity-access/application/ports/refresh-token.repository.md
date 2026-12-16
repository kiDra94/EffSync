---
description: "contexts/identity-access/application/ports/refresh-token.repository in EffSync's backend code: its exports and their doc comments."
---

# contexts/identity-access/application/ports/refresh-token.repository

## Classes

### `abstract` RefreshTokenRepository

Login sessions (decision Q8b): rows hold only the token's hash.

#### Extended by

- [`PrismaRefreshTokenRepository`](../../infrastructure/persistence/prisma-refresh-token.repository.md#prismarefreshtokenrepository)

#### Constructors

##### Constructor

```ts
new RefreshTokenRepository(): RefreshTokenRepository;
```

###### Returns

[`RefreshTokenRepository`](#abstract-refreshtokenrepository)

#### Methods

##### create()

```ts
abstract create(token): Promise<{
  id: number;
}>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `token` | [`NewRefreshToken`](#newrefreshtoken) |

###### Returns

`Promise`\<\{
  `id`: `number`;
\}\>

##### deleteExpired()

```ts
abstract deleteExpired(): Promise<number>;
```

Deletes the rows whose expiry has passed; returns how many.

###### Returns

`Promise`\<`number`\>

##### findActiveByHash()

```ts
abstract findActiveByHash(tokenHash): Promise<object & object | null>;
```

The not revoked, not expired session with this hash, with its user and roles.

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `tokenHash` | `string` |

###### Returns

`Promise`\<`object` & `object` \| `null`\>

##### isSessionActive()

```ts
abstract isSessionActive(userId, sessionId): Promise<boolean>;
```

#174 SR6: whether the user's session with this id is neither revoked nor expired.

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `userId` | `number` |
| `sessionId` | `string` |

###### Returns

`Promise`\<`boolean`\>

##### listActive()

```ts
abstract listActive(userId): Promise<ActiveSession[]>;
```

#165: the user's not revoked, not expired sessions, the latest use first.

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `userId` | `number` |

###### Returns

`Promise`\<`ActiveSession`[]\>

##### revokeAllForUser()

```ts
abstract revokeAllForUser(userId): Promise<number>;
```

Revokes all active sessions of the user (password change, M13); returns how many.

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `userId` | `number` |

###### Returns

`Promise`\<`number`\>

##### revokeIfActive()

```ts
abstract revokeIfActive(id, userId): Promise<boolean>;
```

Revokes the row if it is still active; false if someone else revoked it
first. Like every revoke here, it waits for the user's other session
changes (review #165): call it inside the refresh's unit of work, so the
rotation finishes before anyone else touches the user's sessions.

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `id` | `number` |
| `userId` | `number` |

###### Returns

`Promise`\<`boolean`\>

##### revokeSession()

```ts
abstract revokeSession(userId, sessionId): Promise<boolean>;
```

#165: revokes the user's active session with this id; false if there is none.

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `userId` | `number` |
| `sessionId` | `string` |

###### Returns

`Promise`\<`boolean`\>

##### revokeSessionOfToken()

```ts
abstract revokeSessionOfToken(tokenHash): Promise<string | null>;
```

Ends the session this token belongs to, even if another tab rotated it
already; its id, or null for an unknown token (#174 SR6: its sockets end).

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `tokenHash` | `string` |

###### Returns

`Promise`\<`string` \| `null`\>

##### sessionIdOf()

```ts
abstract sessionIdOf(userId, tokenHash): Promise<string | null>;
```

#165: the session of the user's row with this hash, revoked or not; null if none.

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `userId` | `number` |
| `tokenHash` | `string` |

###### Returns

`Promise`\<`string` \| `null`\>

## Interfaces

### NewRefreshToken

A new session: only the refresh token's SHA-256 hash is stored.

#### Properties

| Property | Type | Description |
| ------ | ------ | ------ |
| <a id="property-created-at"></a> `created_at?` | `Date` | - |
| <a id="property-device"></a> `device` | `string` \| `null` | #165 D3: "Firefox · Linux", or null when unknown |
| <a id="property-expires-at"></a> `expires_at` | `Date` | - |
| <a id="property-session-id"></a> `session_id?` | `string` | #165 D2: a rotation carries the session's id and start; a sign-in leaves them to the database |
| <a id="property-token-hash"></a> `token_hash` | `string` | - |
| <a id="property-user-id"></a> `user_id` | `number` | - |
