---
description: "contexts/identity-access/infrastructure/persistence/prisma-two-factor.repository in EffSync's backend code: its exports and their doc comments."
---

# contexts/identity-access/infrastructure/persistence/prisma-two-factor.repository

## Classes

### PrismaTwoFactorRepository

The TOTP secrets on Prisma (table user_two_factor, decision Q8d, M32).

#### Extends

- [`TwoFactorRepository`](../../application/ports/two-factor.repository.md#abstract-twofactorrepository)

#### Constructors

##### Constructor

```ts
new PrismaTwoFactorRepository(unitOfWork): PrismaTwoFactorRepository;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `unitOfWork` | [`PrismaUnitOfWork`](../../../../shared/infrastructure/prisma/prisma-unit-of-work.md#prismaunitofwork) |

###### Returns

[`PrismaTwoFactorRepository`](#prismatwofactorrepository)

###### Overrides

[`TwoFactorRepository`](../../application/ports/two-factor.repository.md#abstract-twofactorrepository).[`constructor`](../../application/ports/two-factor.repository.md#constructor)

#### Methods

##### delete()

```ts
delete(userId): Promise<boolean>;
```

Whether there was a row to delete.

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `userId` | `number` |

###### Returns

`Promise`\<`boolean`\>

###### Overrides

[`TwoFactorRepository`](../../application/ports/two-factor.repository.md#abstract-twofactorrepository).[`delete`](../../application/ports/two-factor.repository.md#delete)

##### find()

```ts
find(userId): Prisma__user_two_factorClient<
  | {
}
| null, null, DefaultArgs, PrismaClientOptions>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `userId` | `number` |

###### Returns

`Prisma__user_two_factorClient`\<
  \| \{
\}
  \| `null`, `null`, `DefaultArgs`, `PrismaClientOptions`\>

###### Overrides

[`TwoFactorRepository`](../../application/ports/two-factor.repository.md#abstract-twofactorrepository).[`find`](../../application/ports/two-factor.repository.md#find)

##### markEnabled()

```ts
markEnabled(userId, at): Promise<void>;
```

Switches two-factor sign-in on: the code from the app was right.

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `userId` | `number` |
| `at` | `Date` |

###### Returns

`Promise`\<`void`\>

###### Overrides

[`TwoFactorRepository`](../../application/ports/two-factor.repository.md#abstract-twofactorrepository).[`markEnabled`](../../application/ports/two-factor.repository.md#markenabled)

##### savePending()

```ts
savePending(userId, secretEncrypted): Promise<void>;
```

Stores a new secret that isn't enabled yet, replacing a pending one.

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `userId` | `number` |
| `secretEncrypted` | `string` |

###### Returns

`Promise`\<`void`\>

###### Overrides

[`TwoFactorRepository`](../../application/ports/two-factor.repository.md#abstract-twofactorrepository).[`savePending`](../../application/ports/two-factor.repository.md#savepending)
