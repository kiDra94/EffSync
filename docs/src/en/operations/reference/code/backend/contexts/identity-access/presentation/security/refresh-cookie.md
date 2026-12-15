---
description: "contexts/identity-access/presentation/security/refresh-cookie in EffSync's backend code: its exports and their doc comments."
---

# contexts/identity-access/presentation/security/refresh-cookie

## Variables

### REFRESH\_COOKIE

```ts
const REFRESH_COOKIE: "effsync_rt" = "effsync_rt";
```

The refresh token's cookie (#149, decision C1): httpOnly, so no script in
the page can read it, and sent only to the auth routes. No Domain: frontend
and API share one domain behind the reverse proxy (decision P1).

## Functions

### assertFrontendOrigin()

```ts
function assertFrontendOrigin(req): void;
```

CSRF protection for the routes that read the cookie (T13, decision C2):
browsers send Origin with every script POST, so only the frontend itself
passes. SameSite=Strict already keeps the cookie off cross-site requests.

#### Parameters

| Parameter | Type |
| ------ | ------ |
| `req` | `Pick`\<`Request`, `"headers"`\> |

#### Returns

`void`

***

### clearRefreshCookie()

```ts
function clearRefreshCookie(res): void;
```

Clears the cookie; the browser only drops it for the same path and flags.

#### Parameters

| Parameter | Type |
| ------ | ------ |
| `res` | `Response` |

#### Returns

`void`

***

### refreshCookieOf()

```ts
function refreshCookieOf(req): string | undefined;
```

The refresh token from the cookie, or undefined.

#### Parameters

| Parameter | Type |
| ------ | ------ |
| `req` | `Request` |

#### Returns

`string` \| `undefined`

***

### rejectForeignOrigin()

```ts
function rejectForeignOrigin(req): void;
```

Login CSRF (security review of #149, decision C6): the routes that set the
cookie (login, 2FA step, password change) refuse another site's request,
e.g. a form POST that would sign the victim's browser in to the attacker's
account. Browsers send Origin with every POST; a client without a browser
(curl, the tests) sends none and can't be made to act for a user. Where an
extension strips Origin, the browser's Sec-Fetch-Site still tells a
cross-site request apart (CK5 review).

#### Parameters

| Parameter | Type |
| ------ | ------ |
| `req` | `Pick`\<`Request`, `"headers"`\> |

#### Returns

`void`

***

### setRefreshCookie()

```ts
function setRefreshCookie(res, refreshToken): void;
```

Sets the cookie for a new or rotated session; the database keeps the real expiry.

#### Parameters

| Parameter | Type |
| ------ | ------ |
| `res` | `Response` |
| `refreshToken` | `string` |

#### Returns

`void`
