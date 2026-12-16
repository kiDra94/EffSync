---
description: "shared/application/realtime in EffSync's backend code: its exports and their doc comments."
---

# shared/application/realtime

## Classes

### `abstract` RealtimeAuthenticator

Checks a socket's handshake token (port; identity-access implements it):
the user, or null if the socket must be refused (also for an invalid or
expired token, or one whose session has ended).

#### Extended by

- [`JwtRealtimeAuthenticator`](../../contexts/identity-access/infrastructure/jwt-realtime-authenticator.md#jwtrealtimeauthenticator)

#### Constructors

##### Constructor

```ts
new RealtimeAuthenticator(): RealtimeAuthenticator;
```

###### Returns

[`RealtimeAuthenticator`](#abstract-realtimeauthenticator)

#### Methods

##### authenticate()

```ts
abstract authenticate(token): Promise<RealtimeUser | null>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `token` | `unknown` |

###### Returns

`Promise`\<[`RealtimeUser`](#realtimeuser) \| `null`\>

***

### RealtimeChannelRegistry

The channel sources of all contexts; each registers itself on start.

#### Constructors

##### Constructor

```ts
new RealtimeChannelRegistry(): RealtimeChannelRegistry;
```

###### Returns

[`RealtimeChannelRegistry`](#realtimechannelregistry)

#### Methods

##### channelsFor()

```ts
channelsFor(userId): Promise<string[]>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `userId` | `number` |

###### Returns

`Promise`\<`string`[]\>

##### register()

```ts
register(source): void;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `source` | [`RealtimeChannelSource`](#realtimechannelsource) |

###### Returns

`void`

***

### `abstract` RealtimePublisher

Realtime messages to the browser (GOALS.md M20). Contexts publish through
RealtimePublisher; the Socket.io transport in shared/infrastructure/realtime
implements it. A user's sockets are in the channel `user_<id>`; a context
names its own channels (communication: `chat_<roomId>`).

#### Extended by

- [`SocketIoRealtime`](../infrastructure/realtime/socket-io-realtime.md#socketiorealtime)

#### Constructors

##### Constructor

```ts
new RealtimePublisher(): RealtimePublisher;
```

###### Returns

[`RealtimePublisher`](#abstract-realtimepublisher)

#### Methods

##### addUserToChannel()

```ts
abstract addUserToChannel(userId, channel): void;
```

Puts every open socket of the user into the channel (M21).

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `userId` | `number` |
| `channel` | `string` |

###### Returns

`void`

##### removeUserFromChannel()

```ts
abstract removeUserFromChannel(userId, channel): void;
```

Removes every socket of the user from the channel.

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `userId` | `number` |
| `channel` | `string` |

###### Returns

`void`

##### toChannel()

```ts
abstract toChannel(
   channel, 
   event, 
   data
): void;
```

Sends an event to every socket in the channel.

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `channel` | `string` |
| `event` | `string` |
| `data` | `unknown` |

###### Returns

`void`

##### toUser()

```ts
abstract toUser(
   userId, 
   event, 
   data
): void;
```

Sends an event to every socket of the user.

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `userId` | `number` |
| `event` | `string` |
| `data` | `unknown` |

###### Returns

`void`

***

### `abstract` RealtimeSessions

Ends live sockets when a session ends (#174 SR6, Vuln 6); the transport
implements it, identity-access calls it after a password change, a
sign-out and the like. The browser of a session that still lives
reconnects with a fresh token.

#### Constructors

##### Constructor

```ts
new RealtimeSessions(): RealtimeSessions;
```

###### Returns

[`RealtimeSessions`](#abstract-realtimesessions)

#### Methods

##### disconnectSession()

```ts
abstract disconnectSession(sessionId): void;
```

Disconnects the sockets opened with the session's access tokens.

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `sessionId` | `string` |

###### Returns

`void`

##### disconnectUser()

```ts
abstract disconnectUser(userId): void;
```

Disconnects every socket of the user.

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `userId` | `number` |

###### Returns

`void`

## Interfaces

### RealtimeChannelSource

A context's channels a user's socket joins on connecting.

#### Methods

##### channelsFor()

```ts
channelsFor(userId): Promise<string[]>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `userId` | `number` |

###### Returns

`Promise`\<`string`[]\>

***

### RealtimeUser

Who a socket belongs to, once its handshake token is accepted.

#### Properties

| Property | Type | Description |
| ------ | ------ | ------ |
| <a id="property-expiresat"></a> `expiresAt` | `number` | when the access token expires, in ms since 1970; the socket ends then |
| <a id="property-sessionid"></a> `sessionId` | `string` | the session the access token belongs to (#174 SR6) |
| <a id="property-userid"></a> `userId` | `number` | - |
| <a id="property-username"></a> `username` | `string` | - |

## Variables

### REALTIME\_GATEWAY\_OPTIONS

```ts
const REALTIME_GATEWAY_OPTIONS: object;
```

The Socket.io gateway options, shared by every gateway on the one server:
the origin is checked per request (the decorator runs before .env is
loaded) and only the frontend's origin is allowed (T13).

#### Type Declaration

| Name | Type | Default value |
| ------ | ------ | ------ |
| <a id="property-cors"></a> `cors` | `object` | - |
| `cors.credentials` | `boolean` | `true` |
| `cors.origin()` | (`origin`, `callback`) => `void` | - |

## Functions

### sessionChannel()

```ts
function sessionChannel(sessionId): string;
```

The channel of the sockets of one session (#174 SR6).

#### Parameters

| Parameter | Type |
| ------ | ------ |
| `sessionId` | `string` |

#### Returns

`string`

***

### userChannel()

```ts
function userChannel(userId): string;
```

The channel of all sockets of a user.

#### Parameters

| Parameter | Type |
| ------ | ------ |
| `userId` | `number` |

#### Returns

`string`
