---
description: "utils/remaining in EffSync's frontend code: its exports and their doc comments."
---

# utils/remaining

## Functions

### formatRemaining()

```ts
function formatRemaining(result, t): any;
```

"1 Tag, 9 Std." / "1 day, 9 h" with the given t().

#### Parameters

| Parameter | Type |
| ------ | ------ |
| `result` | `any` |
| `t` | `any` |

#### Returns

`any`

***

### remaining()

```ts
function remaining(deadline, now?): 
  | {
  parts: object[];
  past: boolean;
}
  | null;
```

\{ parts: [\{ key, n \}], past \} for a deadline: days and hours, hours and
minutes, or minutes (at least one); past=true when the deadline has passed
(the parts are then the time since). Null without a deadline.

#### Parameters

| Parameter | Type |
| ------ | ------ |
| `deadline` | `any` |
| `now?` | `Date` |

#### Returns

  \| \{
  `parts`: `object`[];
  `past`: `boolean`;
\}
  \| `null`
