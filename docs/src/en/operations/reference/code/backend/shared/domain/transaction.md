---
description: "shared/domain/transaction in EffSync's backend code: its exports and their doc comments."
---

# shared/domain/transaction

## Interfaces

### Transaction

An open transaction, opaque outside infrastructure: repository ports in
\<context\>/domain/ can take it as a parameter, and only the Prisma
repositories turn it back into a database client (prismaTransaction).

#### Properties

| Property | Modifier | Type |
| ------ | ------ | ------ |
| <a id="property-transaction"></a> `__transaction` | `readonly` | *typeof* [`__transaction`](#property-transaction) |
