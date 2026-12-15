---
description: "contexts/school-organization/domain/schedule-period in EffSync's backend code: its exports and their doc comments."
---

# contexts/school-organization/domain/schedule-period

## Functions

### isValidPeriod()

```ts
function isValidPeriod(validFrom, validTo): boolean;
```

A schedule's period: if both ends are set, it starts before it ends.

#### Parameters

| Parameter | Type |
| ------ | ------ |
| `validFrom` | `Date` \| `null` \| `undefined` |
| `validTo` | `Date` \| `null` \| `undefined` |

#### Returns

`boolean`
