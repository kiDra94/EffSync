---
description: "contexts/task-management/infrastructure/task-account-deletion in EffSync's backend code: its exports and their doc comments."
---

# contexts/task-management/infrastructure/task-account-deletion

## Classes

### TaskAccountDeletion

task-management's part of an account deletion (T10, decision H1, M15
step 6): the task work stays under the ghost user, assignments end. Runs
in identity-access's deletion unit of work; `task_members` cascade.

#### Implements

- [`AccountDeletionParticipant`](../../identity-access/application/account-deletion.md#accountdeletionparticipant)
- `OnModuleInit`

#### Constructors

##### Constructor

```ts
new TaskAccountDeletion(unitOfWork, registry): TaskAccountDeletion;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `unitOfWork` | [`PrismaUnitOfWork`](../../../shared/infrastructure/prisma/prisma-unit-of-work.md#prismaunitofwork) |
| `registry` | [`AccountDeletionRegistry`](../../identity-access/application/account-deletion.md#accountdeletionregistry) |

###### Returns

[`TaskAccountDeletion`](#taskaccountdeletion)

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
