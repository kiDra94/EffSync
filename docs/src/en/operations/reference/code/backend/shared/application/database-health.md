---
description: "shared/application/database-health in EffSync's backend code: its exports and their doc comments."
---

# shared/application/database-health

## Classes

### `abstract` DatabaseHealth

Whether the database answers (#173, D7: the health route).

#### Extended by

- [`PrismaDatabaseHealth`](../infrastructure/prisma/prisma-database-health.md#prismadatabasehealth)

#### Constructors

##### Constructor

```ts
new DatabaseHealth(): DatabaseHealth;
```

###### Returns

[`DatabaseHealth`](#abstract-databasehealth)

#### Methods

##### reachable()

```ts
abstract reachable(): Promise<boolean>;
```

###### Returns

`Promise`\<`boolean`\>
