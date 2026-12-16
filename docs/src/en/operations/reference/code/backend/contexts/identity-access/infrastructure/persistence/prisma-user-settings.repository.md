---
description: "contexts/identity-access/infrastructure/persistence/prisma-user-settings.repository in EffSync's backend code: its exports and their doc comments."
---

# contexts/identity-access/infrastructure/persistence/prisma-user-settings.repository

## Classes

### PrismaUserSettingsRepository

The users' settings on Prisma (table user_settings, decision Q8f, M25; language #147 FE4).

#### Extends

- [`UserSettingsRepository`](../../application/ports/user-settings.repository.md#abstract-usersettingsrepository)

#### Constructors

##### Constructor

```ts
new PrismaUserSettingsRepository(unitOfWork): PrismaUserSettingsRepository;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `unitOfWork` | [`PrismaUnitOfWork`](../../../../shared/infrastructure/prisma/prisma-unit-of-work.md#prismaunitofwork) |

###### Returns

[`PrismaUserSettingsRepository`](#prismausersettingsrepository)

###### Overrides

[`UserSettingsRepository`](../../application/ports/user-settings.repository.md#abstract-usersettingsrepository).[`constructor`](../../application/ports/user-settings.repository.md#constructor)

#### Methods

##### find()

```ts
find(userId): Promise<
  | Partial<UserSettings>
| null>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `userId` | `number` |

###### Returns

`Promise`\<
  \| `Partial`\<[`UserSettings`](../../domain/user-settings.md#usersettings)\>
  \| `null`\>

###### Overrides

[`UserSettingsRepository`](../../application/ports/user-settings.repository.md#abstract-usersettingsrepository).[`find`](../../application/ports/user-settings.repository.md#find)

##### save()

```ts
save(userId, changes): Promise<Partial<UserSettings>>;
```

Saves the given fields, keeps the others, and answers the stored settings.

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `userId` | `number` |
| `changes` | `Partial`\<[`UserSettings`](../../domain/user-settings.md#usersettings)\> |

###### Returns

`Promise`\<`Partial`\<[`UserSettings`](../../domain/user-settings.md#usersettings)\>\>

###### Overrides

[`UserSettingsRepository`](../../application/ports/user-settings.repository.md#abstract-usersettingsrepository).[`save`](../../application/ports/user-settings.repository.md#save)
