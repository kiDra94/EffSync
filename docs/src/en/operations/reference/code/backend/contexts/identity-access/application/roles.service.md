---
description: "contexts/identity-access/application/roles.service in EffSync's backend code: its exports and their doc comments."
---

# contexts/identity-access/application/roles.service

## Classes

### RolesService

The roles and the permissions each one has; setPermissions replaces a role's
whole set.

#### Constructors

##### Constructor

```ts
new RolesService(roles): RolesService;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `roles` | [`RoleRepository`](ports/access.repositories.md#abstract-rolerepository) |

###### Returns

[`RolesService`](#rolesservice)

#### Methods

##### findAll()

```ts
findAll(): Promise<(object & object)[]>;
```

Returns all available roles

###### Returns

`Promise`\<(`object` & `object`)[]\>

##### findOne()

```ts
findOne(roleId): Promise<object & object | null>;
```

Returns one role with its permissions

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `roleId` | `number` |

###### Returns

`Promise`\<`object` & `object` \| `null`\>

##### setPermissions()

```ts
setPermissions(roleId, entries): Promise<object & object | null>;
```

The Superuser's system configuration (T77, decision Q18, M35): the role
gets exactly these permissions, and each entry with flags gives its
permission those flags, for every role (decision I2). Users of the role have them at once (decision
I3). Refused if it would lock the Superuser out.

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `roleId` | `number` |
| `entries` | [`RolePermissionEntry`](ports/access.repositories.md#rolepermissionentry)[] |

###### Returns

`Promise`\<`object` & `object` \| `null`\>
