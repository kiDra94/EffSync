---
description: "contexts/identity-access/infrastructure/jwt-realtime-authenticator in EffSync's backend code: its exports and their doc comments."
---

# contexts/identity-access/infrastructure/jwt-realtime-authenticator

## Classes

### JwtRealtimeAuthenticator

A socket's handshake token is an access token of a session that is still
active (#174 SR6), and the user needs view_dashboard: the socket is as
protected as the chat REST routes (T54, decision F1).

#### Extends

- [`RealtimeAuthenticator`](../../../shared/application/realtime.md#abstract-realtimeauthenticator)

#### Constructors

##### Constructor

```ts
new JwtRealtimeAuthenticator(
   jwtService, 
   permissionsService, 
   refreshTokens
): JwtRealtimeAuthenticator;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `jwtService` | `JwtService` |
| `permissionsService` | [`PermissionsService`](../application/permissions.service.md#permissionsservice) |
| `refreshTokens` | [`RefreshTokenRepository`](../application/ports/refresh-token.repository.md#abstract-refreshtokenrepository) |

###### Returns

[`JwtRealtimeAuthenticator`](#jwtrealtimeauthenticator)

###### Overrides

[`RealtimeAuthenticator`](../../../shared/application/realtime.md#abstract-realtimeauthenticator).[`constructor`](../../../shared/application/realtime.md#constructor)

#### Methods

##### authenticate()

```ts
authenticate(token): Promise<
  | RealtimeUser
| null>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `token` | `unknown` |

###### Returns

`Promise`\<
  \| [`RealtimeUser`](../../../shared/application/realtime.md#realtimeuser)
  \| `null`\>

###### Overrides

[`RealtimeAuthenticator`](../../../shared/application/realtime.md#abstract-realtimeauthenticator).[`authenticate`](../../../shared/application/realtime.md#authenticate)
