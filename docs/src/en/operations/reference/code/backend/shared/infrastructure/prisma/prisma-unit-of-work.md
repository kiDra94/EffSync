---
description: "shared/infrastructure/prisma/prisma-unit-of-work in EffSync's backend code: its exports and their doc comments."
---

# shared/infrastructure/prisma/prisma-unit-of-work

## Classes

### PrismaUnitOfWork

Transaction boundary of a use case (L1, GOALS.md "One transaction per task
use case"): everything the work does commits together or not at all.
A nested run() - e.g. a use case calling another context's use case - joins
the transaction that is already open. Implemented by PrismaUnitOfWork.

#### Extends

- [`UnitOfWork`](../../application/unit-of-work.md#abstract-unitofwork)

#### Constructors

##### Constructor

```ts
new PrismaUnitOfWork(prisma): PrismaUnitOfWork;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `prisma` | [`PrismaService`](prisma.service.md#prismaservice) |

###### Returns

[`PrismaUnitOfWork`](#prismaunitofwork)

###### Overrides

[`UnitOfWork`](../../application/unit-of-work.md#abstract-unitofwork).[`constructor`](../../application/unit-of-work.md#constructor)

#### Methods

##### client()

```ts
client(): Prisma.TransactionClient;
```

For repositories: the open transaction, or the plain client outside one.

###### Returns

`Prisma.TransactionClient`

##### run()

```ts
run<T>(work): Promise<T>;
```

###### Type Parameters

| Type Parameter |
| ------ |
| <a id="type-parameter-t"></a> `T` |

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `work` | (`transaction`) => `Promise`\<`T`\> |

###### Returns

`Promise`\<`T`\>

###### Overrides

[`UnitOfWork`](../../application/unit-of-work.md#abstract-unitofwork).[`run`](../../application/unit-of-work.md#run)
