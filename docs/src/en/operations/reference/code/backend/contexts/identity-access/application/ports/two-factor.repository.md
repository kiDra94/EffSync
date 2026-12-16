---
description: "contexts/identity-access/application/ports/two-factor.repository in EffSync's backend code: its exports and their doc comments."
---

# contexts/identity-access/application/ports/two-factor.repository

## Classes

### `abstract` TwoFactorRepository

The TOTP secrets (port; Prisma in infrastructure).

#### Extended by

- [`PrismaTwoFactorRepository`](../../infrastructure/persistence/prisma-two-factor.repository.md#prismatwofactorrepository)

#### Constructors

##### Constructor

```ts
new TwoFactorRepository(): TwoFactorRepository;
```

###### Returns

[`TwoFactorRepository`](#abstract-twofactorrepository)

#### Methods

##### delete()

```ts
abstract delete(userId): Promise<boolean>;
```

Whether there was a row to delete.

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `userId` | `number` |

###### Returns

`Promise`\<`boolean`\>

##### find()

```ts
abstract find(userId): Promise<TwoFactorRecord | null>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `userId` | `number` |

###### Returns

`Promise`\<[`TwoFactorRecord`](#twofactorrecord) \| `null`\>

##### markEnabled()

```ts
abstract markEnabled(userId, at): Promise<void>;
```

Switches two-factor sign-in on: the code from the app was right.

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `userId` | `number` |
| `at` | `Date` |

###### Returns

`Promise`\<`void`\>

##### savePending()

```ts
abstract savePending(userId, secretEncrypted): Promise<void>;
```

Stores a new secret that isn't enabled yet, replacing a pending one.

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `userId` | `number` |
| `secretEncrypted` | `string` |

###### Returns

`Promise`\<`void`\>

## Interfaces

### TwoFactorRecord

A user's TOTP secret (table user_two_factor, decision Q8d, M32).

#### Properties

| Property | Type | Description |
| ------ | ------ | ------ |
| <a id="property-enabled-at"></a> `enabled_at` | `Date` \| `null` | null while the setup waits for its first code |
| <a id="property-secret-encrypted"></a> `secret_encrypted` | `string` | - |
| <a id="property-user-id"></a> `user_id` | `number` | - |
