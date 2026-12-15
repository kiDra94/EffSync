---
description: "contexts/school-organization/infrastructure/persistence/in-use in EffSync's backend code: its exports and their doc comments."
---

# contexts/school-organization/infrastructure/persistence/in-use

## Functions

### deleteUnlessReferenced()

```ts
function deleteUnlessReferenced(remove): Promise<boolean>;
```

Runs a delete; false if a foreign key still refers to the row (P2003),
so the use case can answer 409 instead of 500.

#### Parameters

| Parameter | Type |
| ------ | ------ |
| `remove` | () => `Promise`\<`unknown`\> |

#### Returns

`Promise`\<`boolean`\>
