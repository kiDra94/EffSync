---
description: "api/httpClient in EffSync's frontend code: its exports and their doc comments."
---

# api/httpClient

## Variables

### apiClient

```ts
const apiClient: AxiosInstance;
```

The axios client of the API: the access token on every request, the refresh
cookie along, and on a 401 one refresh and a retry.

## Functions

### currentToken()

```ts
function currentToken(): any;
```

The access token in memory (#149): the auth store's, or null.

#### Returns

`any`

***

### refreshSession()

```ts
function refreshSession(): any;
```

Renews the access token through the httpOnly refresh cookie (#149) and
returns it. Rejects with `sessionEnded: true` when the server refused the
cookie (or there is none); any other rejection (network, 429, 500) leaves
the session alone. Used by the 401 handling, the page load (authStore) and
the WebSocket reconnect (socketAuth.js).

#### Returns

`any`

***

### setAuthStore()

```ts
function setAuthStore(store): void;
```

Hands the client the auth store (main.js): its token goes on every request,
and a refresh updates it.

#### Parameters

| Parameter | Type |
| ------ | ------ |
| `store` | `any` |

#### Returns

`void`
