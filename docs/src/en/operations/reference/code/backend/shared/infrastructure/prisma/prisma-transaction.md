---
description: "shared/infrastructure/prisma/prisma-transaction in EffSync's backend code: its exports and their doc comments."
---

# shared/infrastructure/prisma/prisma-transaction

## Functions

### prismaTransaction()

```ts
function prismaTransaction(transaction): Prisma.TransactionClient;
```

The Prisma client behind an application-level Transaction (for repositories).

#### Parameters

| Parameter | Type |
| ------ | ------ |
| `transaction` | [`Transaction`](../../domain/transaction.md#transaction) |

#### Returns

`Prisma.TransactionClient`
