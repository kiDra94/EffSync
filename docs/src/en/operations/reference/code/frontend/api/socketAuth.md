---
description: "api/socketAuth in EffSync's frontend code: its exports and their doc comments."
---

# api/socketAuth

## Functions

### reconnectWithFreshToken()

```ts
function reconnectWithFreshToken(socket): void;
```

The gateway accepts a token of an active session at the handshake and drops
the connection when that token expires or the session ends: sign-out, a
password change, 2FA turned on (#174 SR6, "io server disconnect").
socket.io doesn't reconnect after that by itself. Refresh the session and
connect again, at most once a minute so a refused token can't loop; a
session that ended can't be refreshed, so its socket stays closed.

#### Parameters

| Parameter | Type |
| ------ | ------ |
| `socket` | `any` |

#### Returns

`void`

***

### socketAuth()

```ts
function socketAuth(fallback?): (send) => any;
```

Socket.io `auth` option that reads the access token at every (re)connect:
it is renewed every 15 minutes (T51, M12) and lives in memory (#149).
`fallback` is the token the connection was opened with.

#### Parameters

| Parameter | Type | Default value |
| ------ | ------ | ------ |
| `fallback?` | `null` | `null` |

#### Returns

(`send`) => `any`
