---
description: "contexts/notifications/infrastructure/notifications-account-deletion in EffSync's backend code: its exports and their doc comments."
---

# contexts/notifications/infrastructure/notifications-account-deletion

## Classes

### NotificationsAccountDeletion

notifications' part of an account deletion (T10, decision H1, moved here
in M23): the user's own notifications go; in other members' chat
notifications (communication writes them as "💬 \<name\>: \<text\>") the name
becomes the ghost user's, the message stays (review M14 (3)). email_logs
and email_preferences cascade.

#### Implements

- [`AccountDeletionParticipant`](../../identity-access/application/account-deletion.md#accountdeletionparticipant)
- `OnModuleInit`

#### Constructors

##### Constructor

```ts
new NotificationsAccountDeletion(unitOfWork, registry): NotificationsAccountDeletion;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `unitOfWork` | [`PrismaUnitOfWork`](../../../shared/infrastructure/prisma/prisma-unit-of-work.md#prismaunitofwork) |
| `registry` | [`AccountDeletionRegistry`](../../identity-access/application/account-deletion.md#accountdeletionregistry) |

###### Returns

[`NotificationsAccountDeletion`](#notificationsaccountdeletion)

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
