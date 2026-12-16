---
description: "contexts/identity-access/domain/avatar in EffSync's backend code: its exports and their doc comments."
---

# contexts/identity-access/domain/avatar

## Variables

### MAX\_AVATAR\_BYTES

```ts
const MAX_AVATAR_BYTES: number;
```

The profile picture's rules (T47, decision Q8c, M27).

## Functions

### isAvatarType()

```ts
function isAvatarType(mime): mime is string;
```

Whether the type the content shows is an accepted image.

#### Parameters

| Parameter | Type |
| ------ | ------ |
| `mime` | `string` \| `null` |

#### Returns

`mime is string`
