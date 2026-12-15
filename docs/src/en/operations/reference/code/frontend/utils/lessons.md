---
description: "utils/lessons in EffSync's frontend code: its exports and their doc comments."
---

# utils/lessons

## Functions

### todaysLessons()

```ts
function todaysLessons(
   slots, 
   now?, 
   ownUserId?
): any;
```

Today's lessons; `now` marks the one going on (FE11). The slots are read
once, by the calendar's myLessons; the signed-in user's id leaves their own
name out (#153 FG1).

#### Parameters

| Parameter | Type | Default value |
| ------ | ------ | ------ |
| `slots` | `any` | `undefined` |
| `now?` | `Date` | `...` |
| `ownUserId?` | `null` | `null` |

#### Returns

`any`
