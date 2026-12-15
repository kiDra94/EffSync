---
description: "utils/legacySession in EffSync's frontend code: its exports and their doc comments."
---

# utils/legacySession

## Functions

### forgetLegacySession()

```ts
function forgetLegacySession(storage?): void;
```

#174 SR12 (L8): before #149 the session lay in localStorage, where any
script on the origin reads it. Browsers that last ran an old version
still hold an old access token and refresh token there; the app forgets
them at start. The session itself is in memory and in the httpOnly cookie.

#### Parameters

| Parameter | Type | Default value |
| ------ | ------ | ------ |
| `storage?` | `Storage` | `globalThis.localStorage` |

#### Returns

`void`
