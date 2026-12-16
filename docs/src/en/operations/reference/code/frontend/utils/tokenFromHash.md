---
description: "utils/tokenFromHash in EffSync's frontend code: its exports and their doc comments."
---

# utils/tokenFromHash

## Functions

### takeTokenFromHash()

```ts
function takeTokenFromHash(route, router): Promise<string | null>;
```

Only the access token, e.g. for the Google reset-password callback.

#### Parameters

| Parameter | Type |
| ------ | ------ |
| `route` | `any` |
| `router` | `any` |

#### Returns

`Promise`\<`string` \| `null`\>

***

### takeTokensFromHash()

```ts
function takeTokensFromHash(route, router): Promise<{
  challenge: string | null;
  token: string | null;
  via: string | null;
}>;
```

Reads `token` (a password reset's), `challenge` (a 2FA user's Google
sign-in) and `via` (how a reset link came, #179) from the URL fragment (decision Q9) and removes the fragment
through the router. A session never travels in a URL (#149: the httpOnly
cookie carries it). Going through vue-router matters: a plain
history.replaceState keeps the token in the router's own history state,
and the next push writes it back into the browser history.
Waits for the replace, so a following push can't cancel it.

#### Parameters

| Parameter | Type |
| ------ | ------ |
| `route` | `any` |
| `router` | `any` |

#### Returns

`Promise`\<\{
  `challenge`: `string` \| `null`;
  `token`: `string` \| `null`;
  `via`: `string` \| `null`;
\}\>
