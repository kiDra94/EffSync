---
description: "contexts/documents-notes/infrastructure/documents-account-deletion in EffSync's backend code: its exports and their doc comments."
---

# contexts/documents-notes/infrastructure/documents-account-deletion

## Classes

### DocumentsAccountDeletion

documents-notes' part of an account deletion (T10, decision H1, moved
here in M19): the user's notes and private uploads are deleted, uploads
that belong to a task and grades stay under the ghost user. Runs in
identity-access's deletion unit of work.

#### Implements

- [`AccountDeletionParticipant`](../../identity-access/application/account-deletion.md#accountdeletionparticipant)
- `OnModuleInit`

#### Constructors

##### Constructor

```ts
new DocumentsAccountDeletion(unitOfWork, registry): DocumentsAccountDeletion;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `unitOfWork` | [`PrismaUnitOfWork`](../../../shared/infrastructure/prisma/prisma-unit-of-work.md#prismaunitofwork) |
| `registry` | [`AccountDeletionRegistry`](../../identity-access/application/account-deletion.md#accountdeletionregistry) |

###### Returns

[`DocumentsAccountDeletion`](#documentsaccountdeletion)

#### Methods

##### anonymizeUser()

```ts
anonymizeUser(userId): Promise<void>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `userId` | `number` |

###### Returns

`Promise`\<`void`\>

###### Implementation of

[`AccountDeletionParticipant`](../../identity-access/application/account-deletion.md#accountdeletionparticipant).[`anonymizeUser`](../../identity-access/application/account-deletion.md#anonymizeuser-1)

##### onModuleInit()

```ts
onModuleInit(): void;
```

###### Returns

`void`

###### Implementation of

`OnModuleInit.onModuleInit`
