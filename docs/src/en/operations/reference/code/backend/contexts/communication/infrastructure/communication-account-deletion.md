---
description: "contexts/communication/infrastructure/communication-account-deletion in EffSync's backend code: its exports and their doc comments."
---

# contexts/communication/infrastructure/communication-account-deletion

## Classes

### CommunicationAccountDeletion

communication's part of an account deletion (T10, decision H1, moved here
in M20): the chat history and the user's rooms stay under the ghost user,
the memberships are deleted. Runs in identity-access's deletion unit of
work.

#### Implements

- [`AccountDeletionParticipant`](../../identity-access/application/account-deletion.md#accountdeletionparticipant)
- `OnModuleInit`

#### Constructors

##### Constructor

```ts
new CommunicationAccountDeletion(unitOfWork, registry): CommunicationAccountDeletion;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `unitOfWork` | [`PrismaUnitOfWork`](../../../shared/infrastructure/prisma/prisma-unit-of-work.md#prismaunitofwork) |
| `registry` | [`AccountDeletionRegistry`](../../identity-access/application/account-deletion.md#accountdeletionregistry) |

###### Returns

[`CommunicationAccountDeletion`](#communicationaccountdeletion)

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
