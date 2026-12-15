---
description: "composables/useMediaQuery in EffSync's frontend code: its exports and their doc comments."
---

# composables/useMediaQuery

## Variables

### PHONE\_QUERY

```ts
const PHONE_QUERY: "(max-width: 900px)" = '(max-width: 900px)';
```

The width below which the sidebar gives way to the bottom bar (decision Q12).

## Functions

### useMediaQuery()

```ts
function useMediaQuery(query): Ref<boolean, boolean>;
```

#147 FE5: whether a media query matches, kept up to date (false without matchMedia).

#### Parameters

| Parameter | Type |
| ------ | ------ |
| `query` | `any` |

#### Returns

`Ref`\<`boolean`, `boolean`\>
