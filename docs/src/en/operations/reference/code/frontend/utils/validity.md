---
description: "utils/validity in EffSync's frontend code: its exports and their doc comments."
---

# utils/validity

## Functions

### validityText()

```ts
function validityText(
   perm, 
   t, 
   language
): any;
```

#147 FE15: a permission's validity in words, the same in the admin card and
on "Meine Rechte": "Unbefristet", or "01.11.2026 bis 31.12.2026" with
"sofort" and "unbefristet" for a missing start or end.

#### Parameters

| Parameter | Type |
| ------ | ------ |
| `perm` | `any` |
| `t` | `any` |
| `language` | `any` |

#### Returns

`any`
