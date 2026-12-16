---
description: "api/avatars in EffSync's frontend code: its exports and their doc comments."
---

# api/avatars

## Functions

### fetchAvatar()

```ts
function fetchAvatar(path): Promise<any>;
```

A user's profile picture (T47, decision Q8c, M27): the path is the
profile_picture of a user response; it needs the token (review M27)

#### Parameters

| Parameter | Type |
| ------ | ------ |
| `path` | `any` |

#### Returns

`Promise`\<`any`\>
