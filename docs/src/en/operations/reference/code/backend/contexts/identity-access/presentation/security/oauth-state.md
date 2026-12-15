---
description: "contexts/identity-access/presentation/security/oauth-state in EffSync's backend code: its exports and their doc comments."
---

# contexts/identity-access/presentation/security/oauth-state

## Classes

### OAuthStateError

A missing or wrong state; the callback's filter turns it into the login page.

#### Extends

- `UnauthorizedException`

#### Constructors

##### Constructor

```ts
new OAuthStateError(): OAuthStateError;
```

###### Returns

[`OAuthStateError`](#oauthstateerror)

###### Overrides

`UnauthorizedException.constructor`

## Type Aliases

### OAuthMode

```ts
type OAuthMode = "signin" | "reset";
```

What the start asked for: a sign-in, or a new password (review M32).

## Variables

### OAUTH\_STATE\_COOKIE

```ts
const OAUTH_STATE_COOKIE: "effsync_oauth" = "effsync_oauth";
```

The Google sign-in's OAuth state (#152, G14, decision C1). Each start keeps
a random state in this cookie and sends it to Google; the callback only
goes on when Google brings back the same value. So another person's
callback URL can't sign this browser in (login CSRF). The API has no
session store, hence a cookie instead of passport's `state: true`.

## Functions

### startOAuthState()

```ts
function startOAuthState(res, mode): string;
```

Starts a Google sign-in: sets the cookie and returns the state for Google.

#### Parameters

| Parameter | Type |
| ------ | ------ |
| `res` | `Response` |
| `mode` | [`OAuthMode`](#oauthmode) |

#### Returns

`string`

***

### takeOAuthState()

```ts
function takeOAuthState(req, res): OAuthMode;
```

Checks the callback's state against the cookie and returns the mode. A
matching state clears the cookie, so it works only once. A wrong one leaves
it: a forged callback link can't cancel a sign-in still at Google (OS1
review), and the cookie only ever matches its own start's state.

#### Parameters

| Parameter | Type |
| ------ | ------ |
| `req` | `Request` |
| `res` | `Response` |

#### Returns

[`OAuthMode`](#oauthmode)
