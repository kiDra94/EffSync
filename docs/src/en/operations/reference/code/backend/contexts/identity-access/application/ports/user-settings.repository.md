---
description: "contexts/identity-access/application/ports/user-settings.repository in EffSync's backend code: its exports and their doc comments."
---

# contexts/identity-access/application/ports/user-settings.repository

## Classes

### `abstract` UserSettingsRepository

The users' settings (table user_settings, decision Q8f; Prisma in infrastructure).

#### Extended by

- [`PrismaUserSettingsRepository`](../../infrastructure/persistence/prisma-user-settings.repository.md#prismausersettingsrepository)

#### Constructors

##### Constructor

```ts
new UserSettingsRepository(): UserSettingsRepository;
```

###### Returns

[`UserSettingsRepository`](#abstract-usersettingsrepository)

#### Methods

##### find()

```ts
abstract find(userId): Promise<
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

##### save()

```ts
abstract save(userId, changes): Promise<Partial<UserSettings>>;
```

Saves the given fields, keeps the others, and answers the stored settings.

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `userId` | `number` |
| `changes` | `Partial`\<[`UserSettings`](../../domain/user-settings.md#usersettings)\> |

###### Returns

`Promise`\<`Partial`\<[`UserSettings`](../../domain/user-settings.md#usersettings)\>\>
