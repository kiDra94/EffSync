---
description: "contexts/school-organization/application/school-account-deletion in EffSync's backend code: its exports and their doc comments."
---

# contexts/school-organization/application/school-account-deletion

## Classes

### SchoolAccountDeletion

school-organization's part of an account deletion (T10, decision H1,
moved here in M22): a teacher who still heads or teaches a class or has
lessons can't be deleted; otherwise the student and teacher profiles go
and supervisor references are cleared. Runs in identity-access's deletion
unit of work.

#### Implements

- [`AccountDeletionParticipant`](../../identity-access/application/account-deletion.md#accountdeletionparticipant)
- `OnModuleInit`

#### Constructors

##### Constructor

```ts
new SchoolAccountDeletion(profiles, registry): SchoolAccountDeletion;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `profiles` | [`SchoolProfileRepository`](ports/school-profile.repository.md#abstract-schoolprofilerepository) |
| `registry` | [`AccountDeletionRegistry`](../../identity-access/application/account-deletion.md#accountdeletionregistry) |

###### Returns

[`SchoolAccountDeletion`](#schoolaccountdeletion)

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

##### assertDeletable()

```ts
assertDeletable(userId): Promise<void>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `userId` | `number` |

###### Returns

`Promise`\<`void`\>

###### Implementation of

[`AccountDeletionParticipant`](../../identity-access/application/account-deletion.md#accountdeletionparticipant).[`assertDeletable`](../../identity-access/application/account-deletion.md#assertdeletable-1)

##### onModuleInit()

```ts
onModuleInit(): void;
```

###### Returns

`void`

###### Implementation of

`OnModuleInit.onModuleInit`
