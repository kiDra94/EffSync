---
description: "contexts/identity-access/application/user-settings.service in EffSync's backend code: its exports and their doc comments."
---

# contexts/identity-access/application/user-settings.service

## Classes

### UserSettingsService

The signed-in user's settings (T68, decision Q8f, M25): stored on the
server, so the theme and (#147 FE4, decision L2) the language follow the
user to every browser and device.

#### Constructors

##### Constructor

```ts
new UserSettingsService(settings): UserSettingsService;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `settings` | [`UserSettingsRepository`](ports/user-settings.repository.md#abstract-usersettingsrepository) |

###### Returns

[`UserSettingsService`](#usersettingsservice)

#### Methods

##### find()

```ts
find(userId): Promise<UserSettings>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `userId` | `number` |

###### Returns

`Promise`\<[`UserSettings`](../domain/user-settings.md#usersettings)\>

##### update()

```ts
update(userId, changes): Promise<UserSettings>;
```

Saves the given fields and answers all settings.

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `userId` | `number` |
| `changes` | `Partial`\<[`UserSettings`](../domain/user-settings.md#usersettings)\> |

###### Returns

`Promise`\<[`UserSettings`](../domain/user-settings.md#usersettings)\>
