---
description: "contexts/identity-access/application/account-deletion in EffSync's backend code: its exports and their doc comments."
---

# contexts/identity-access/application/account-deletion

## Classes

### AccountDeletionRegistry

The participants of an account deletion. Contexts register themselves at
startup, so identity-access doesn't depend on them.

#### Constructors

##### Constructor

```ts
new AccountDeletionRegistry(): AccountDeletionRegistry;
```

###### Returns

[`AccountDeletionRegistry`](#accountdeletionregistry)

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

##### assertDeletable()

```ts
assertDeletable(userId): Promise<void>;
```

Throws if a participant refuses the deletion.

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `userId` | `number` |

###### Returns

`Promise`\<`void`\>

##### register()

```ts
register(participant): void;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `participant` | [`AccountDeletionParticipant`](#accountdeletionparticipant) |

###### Returns

`void`

## Interfaces

### AccountDeletionParticipant

A context that owns rows referring to a user (M15 step 6, rule 4): when
the account is deleted it moves its shared content to the ghost user and
deletes the personal rows, inside the deletion's unit of work. It may
refuse the deletion first (M22: a teacher still assigned to classes).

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

##### assertDeletable()?

```ts
assertDeletable?(userId): Promise<void>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `userId` | `number` |

###### Returns

`Promise`\<`void`\>
