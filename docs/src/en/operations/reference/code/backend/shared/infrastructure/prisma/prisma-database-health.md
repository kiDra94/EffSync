---
description: "shared/infrastructure/prisma/prisma-database-health in EffSync's backend code: its exports and their doc comments."
---

# shared/infrastructure/prisma/prisma-database-health

## Classes

### PrismaDatabaseHealth

DatabaseHealth on Prisma: a `SELECT 1`.

#### Extends

- [`DatabaseHealth`](../../application/database-health.md#abstract-databasehealth)

#### Constructors

##### Constructor

```ts
new PrismaDatabaseHealth(prisma): PrismaDatabaseHealth;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `prisma` | [`PrismaService`](prisma.service.md#prismaservice) |

###### Returns

[`PrismaDatabaseHealth`](#prismadatabasehealth)

###### Overrides

[`DatabaseHealth`](../../application/database-health.md#abstract-databasehealth).[`constructor`](../../application/database-health.md#constructor)

#### Methods

##### reachable()

```ts
reachable(): Promise<boolean>;
```

###### Returns

`Promise`\<`boolean`\>

###### Overrides

[`DatabaseHealth`](../../application/database-health.md#abstract-databasehealth).[`reachable`](../../application/database-health.md#reachable)
