---
description: "composables/useNow in EffSync's frontend code: its exports and their doc comments."
---

# composables/useNow

## Functions

### useNow()

```ts
function useNow(): Ref<Date, Date>;
```

The shared clock: the current time, updated every minute while a component
uses it.

#### Returns

`Ref`\<`Date`, `Date`\>
