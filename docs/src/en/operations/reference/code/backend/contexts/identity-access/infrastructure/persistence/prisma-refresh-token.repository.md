---
description: "contexts/identity-access/infrastructure/persistence/prisma-refresh-token.repository in EffSync's backend code: its exports and their doc comments."
---

# contexts/identity-access/infrastructure/persistence/prisma-refresh-token.repository

## Classes

### PrismaRefreshTokenRepository

Sessions on Prisma; joins the use case's open transaction (unit of work).

#### Extends

- [`RefreshTokenRepository`](../../application/ports/refresh-token.repository.md#abstract-refreshtokenrepository)

#### Constructors

##### Constructor

```ts
new PrismaRefreshTokenRepository(unitOfWork): PrismaRefreshTokenRepository;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `unitOfWork` | [`PrismaUnitOfWork`](../../../../shared/infrastructure/prisma/prisma-unit-of-work.md#prismaunitofwork) |

###### Returns

[`PrismaRefreshTokenRepository`](#prismarefreshtokenrepository)

###### Overrides

[`RefreshTokenRepository`](../../application/ports/refresh-token.repository.md#abstract-refreshtokenrepository).[`constructor`](../../application/ports/refresh-token.repository.md#constructor)

#### Methods

##### create()

```ts
create(token): Prisma__refresh_tokensClient<{
  id: number;
}, never, DefaultArgs, PrismaClientOptions>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `token` | [`NewRefreshToken`](../../application/ports/refresh-token.repository.md#newrefreshtoken) |

###### Returns

`Prisma__refresh_tokensClient`\<\{
  `id`: `number`;
\}, `never`, `DefaultArgs`, `PrismaClientOptions`\>

###### Overrides

[`RefreshTokenRepository`](../../application/ports/refresh-token.repository.md#abstract-refreshtokenrepository).[`create`](../../application/ports/refresh-token.repository.md#create)

##### deleteExpired()

```ts
deleteExpired(): Promise<number>;
```

Deletes the rows whose expiry has passed; returns how many.

###### Returns

`Promise`\<`number`\>

###### Overrides

[`RefreshTokenRepository`](../../application/ports/refresh-token.repository.md#abstract-refreshtokenrepository).[`deleteExpired`](../../application/ports/refresh-token.repository.md#deleteexpired)

##### findActiveByHash()

```ts
findActiveByHash(tokenHash): Prisma__refresh_tokensClient<object & object | null, null, DefaultArgs, PrismaClientOptions>;
```

The not revoked, not expired session with this hash, with its user and roles.

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `tokenHash` | `string` |

###### Returns

`Prisma__refresh_tokensClient`\<`object` & `object` \| `null`, `null`, `DefaultArgs`, `PrismaClientOptions`\>

###### Overrides

[`RefreshTokenRepository`](../../application/ports/refresh-token.repository.md#abstract-refreshtokenrepository).[`findActiveByHash`](../../application/ports/refresh-token.repository.md#findactivebyhash)

##### isSessionActive()

```ts
isSessionActive(userId, sessionId): Promise<boolean>;
```

#174 SR6: whether the user's session with this id is neither revoked nor expired.

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `userId` | `number` |
| `sessionId` | `string` |

###### Returns

`Promise`\<`boolean`\>

###### Overrides

[`RefreshTokenRepository`](../../application/ports/refresh-token.repository.md#abstract-refreshtokenrepository).[`isSessionActive`](../../application/ports/refresh-token.repository.md#issessionactive)

##### listActive()

```ts
listActive(userId): PrismaPromise<object[]>;
```

#165: the user's not revoked, not expired sessions, the latest use first.

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `userId` | `number` |

###### Returns

`PrismaPromise`\<`object`[]\>

###### Overrides

[`RefreshTokenRepository`](../../application/ports/refresh-token.repository.md#abstract-refreshtokenrepository).[`listActive`](../../application/ports/refresh-token.repository.md#listactive)

##### revokeAllForUser()

```ts
revokeAllForUser(userId): Promise<number>;
```

Revokes all active sessions of the user (password change, M13); returns how many.

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `userId` | `number` |

###### Returns

`Promise`\<`number`\>

###### Overrides

[`RefreshTokenRepository`](../../application/ports/refresh-token.repository.md#abstract-refreshtokenrepository).[`revokeAllForUser`](../../application/ports/refresh-token.repository.md#revokeallforuser)

##### revokeIfActive()

```ts
revokeIfActive(id, userId): Promise<boolean>;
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

###### Overrides

[`RefreshTokenRepository`](../../application/ports/refresh-token.repository.md#abstract-refreshtokenrepository).[`revokeIfActive`](../../application/ports/refresh-token.repository.md#revokeifactive)

##### revokeSession()

```ts
revokeSession(userId, sessionId): Promise<boolean>;
```

#165: revokes the user's active session with this id; false if there is none.

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `userId` | `number` |
| `sessionId` | `string` |

###### Returns

`Promise`\<`boolean`\>

###### Overrides

[`RefreshTokenRepository`](../../application/ports/refresh-token.repository.md#abstract-refreshtokenrepository).[`revokeSession`](../../application/ports/refresh-token.repository.md#revokesession)

##### revokeSessionOfToken()

```ts
revokeSessionOfToken(tokenHash): Promise<string | null>;
```

Ends the session this token belongs to, even if another tab rotated it
already; its id, or null for an unknown token (#174 SR6: its sockets end).

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `tokenHash` | `string` |

###### Returns

`Promise`\<`string` \| `null`\>

###### Overrides

[`RefreshTokenRepository`](../../application/ports/refresh-token.repository.md#abstract-refreshtokenrepository).[`revokeSessionOfToken`](../../application/ports/refresh-token.repository.md#revokesessionoftoken)

##### sessionIdOf()

```ts
sessionIdOf(userId, tokenHash): Promise<string | null>;
```

#165: the session of the user's row with this hash, revoked or not; null if none.

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `userId` | `number` |
| `tokenHash` | `string` |

###### Returns

`Promise`\<`string` \| `null`\>

###### Overrides

[`RefreshTokenRepository`](../../application/ports/refresh-token.repository.md#abstract-refreshtokenrepository).[`sessionIdOf`](../../application/ports/refresh-token.repository.md#sessionidof)

## Variables

### SESSION\_LOCK

```ts
const SESSION_LOCK: 165 = 165;
```

The first key of the advisory lock on a user's sessions (#165).
