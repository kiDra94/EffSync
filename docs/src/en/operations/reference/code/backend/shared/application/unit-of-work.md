---
description: "shared/application/unit-of-work in EffSync's backend code: its exports and their doc comments."
---

# shared/application/unit-of-work

## Classes

### `abstract` UnitOfWork

Transaction boundary of a use case (L1, GOALS.md "One transaction per task
use case"): everything the work does commits together or not at all.
A nested run() - e.g. a use case calling another context's use case - joins
the transaction that is already open. Implemented by PrismaUnitOfWork.

#### Extended by

- [`PrismaUnitOfWork`](../infrastructure/prisma/prisma-unit-of-work.md#prismaunitofwork)

#### Constructors

##### Constructor

```ts
new UnitOfWork(): UnitOfWork;
```

###### Returns

[`UnitOfWork`](#abstract-unitofwork)

#### Methods

##### run()

```ts
abstract run<T>(work): Promise<T>;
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
