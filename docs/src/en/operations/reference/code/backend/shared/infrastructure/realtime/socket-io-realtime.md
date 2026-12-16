---
description: "shared/infrastructure/realtime/socket-io-realtime in EffSync's backend code: its exports and their doc comments."
---

# shared/infrastructure/realtime/socket-io-realtime

## Classes

### SocketIoRealtime

The Socket.io transport (M20, until then modules/websocket): accepts a
socket with a valid token, puts it into its user's and its session's
channel and the channels the contexts name, and publishes events to
channels. A socket ends when its access token expires and when its
session or all of its user's sessions end (#174 SR6, RealtimeSessions).

#### Extends

- [`RealtimePublisher`](../../application/realtime.md#abstract-realtimepublisher)

#### Implements

- `OnGatewayConnection`
- `OnGatewayInit`
- `OnGatewayDisconnect`
- [`RealtimeSessions`](../../application/realtime.md#abstract-realtimesessions)

#### Constructors

##### Constructor

```ts
new SocketIoRealtime(authenticator, channels): SocketIoRealtime;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `authenticator` | [`RealtimeAuthenticator`](../../application/realtime.md#abstract-realtimeauthenticator) |
| `channels` | [`RealtimeChannelRegistry`](../../application/realtime.md#realtimechannelregistry) |

###### Returns

[`SocketIoRealtime`](#socketiorealtime)

###### Overrides

[`RealtimePublisher`](../../application/realtime.md#abstract-realtimepublisher).[`constructor`](../../application/realtime.md#constructor-2)

#### Properties

| Property | Type |
| ------ | ------ |
| <a id="property-server"></a> `server` | `Server` |

#### Methods

##### addUserToChannel()

```ts
addUserToChannel(userId, channel): void;
```

Puts every open socket of the user into the channel (M21).

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `userId` | `number` |
| `channel` | `string` |

###### Returns

`void`

###### Overrides

[`RealtimePublisher`](../../application/realtime.md#abstract-realtimepublisher).[`addUserToChannel`](../../application/realtime.md#addusertochannel)

##### afterInit()

```ts
afterInit(): void;
```

###### Returns

`void`

###### Implementation of

`OnGatewayInit.afterInit`

##### disconnectSession()

```ts
disconnectSession(sessionId): void;
```

Disconnects the sockets opened with the session's access tokens.

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `sessionId` | `string` |

###### Returns

`void`

###### Implementation of

[`RealtimeSessions`](../../application/realtime.md#abstract-realtimesessions).[`disconnectSession`](../../application/realtime.md#disconnectsession)

##### disconnectUser()

```ts
disconnectUser(userId): void;
```

Disconnects every socket of the user.

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `userId` | `number` |

###### Returns

`void`

###### Implementation of

[`RealtimeSessions`](../../application/realtime.md#abstract-realtimesessions).[`disconnectUser`](../../application/realtime.md#disconnectuser)

##### handleConnection()

```ts
handleConnection(client): Promise<void>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `client` | `Socket` |

###### Returns

`Promise`\<`void`\>

###### Implementation of

`OnGatewayConnection.handleConnection`

##### handleDisconnect()

```ts
handleDisconnect(client): void;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `client` | `Socket` |

###### Returns

`void`

###### Implementation of

`OnGatewayDisconnect.handleDisconnect`

##### removeUserFromChannel()

```ts
removeUserFromChannel(userId, channel): void;
```

Removes every socket of the user from the channel.

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `userId` | `number` |
| `channel` | `string` |

###### Returns

`void`

###### Overrides

[`RealtimePublisher`](../../application/realtime.md#abstract-realtimepublisher).[`removeUserFromChannel`](../../application/realtime.md#removeuserfromchannel)

##### toChannel()

```ts
toChannel(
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

###### Overrides

[`RealtimePublisher`](../../application/realtime.md#abstract-realtimepublisher).[`toChannel`](../../application/realtime.md#tochannel)

##### toUser()

```ts
toUser(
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

###### Overrides

[`RealtimePublisher`](../../application/realtime.md#abstract-realtimepublisher).[`toUser`](../../application/realtime.md#touser)
