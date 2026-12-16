---
description: "composables/useTokenColors in EffSync's frontend code: its exports and their doc comments."
---

# composables/useTokenColors

## Functions

### useTokenColors()

```ts
function useTokenColors(names): Ref<{
[k: string]: any;
}, {
[k: string]: any;
}>;
```

#147 FE7 (T131): the values of design tokens for code that can't use CSS
variables (Chart.js), read again whenever the theme on \<html\> changes.

#### Parameters

| Parameter | Type |
| ------ | ------ |
| `names` | `any` |

#### Returns

`Ref`\<\{
\[`k`: `string`\]: `any`;
\}, \{
\[`k`: `string`\]: `any`;
\}\>
