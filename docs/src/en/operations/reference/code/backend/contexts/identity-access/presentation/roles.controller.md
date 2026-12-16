---
description: "contexts/identity-access/presentation/roles.controller in EffSync's backend code: its exports and their doc comments."
---

# contexts/identity-access/presentation/roles.controller

## Classes

### RolesController

The routes of /api/roles: the roles and their permissions.

#### Constructors

##### Constructor

```ts
new RolesController(rolesService): RolesController;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `rolesService` | [`RolesService`](../application/roles.service.md#rolesservice) |

###### Returns

[`RolesController`](#rolescontroller)

#### Methods

##### findAll()

```ts
findAll(): Promise<(object & object)[]>;
```

GET /roles
Returns all available roles.

Permissions:
- requires the permission 'manage_users'

###### Returns

`Promise`\<(`object` & `object`)[]\>

##### findOne()

```ts
findOne(id): Promise<object & object | null>;
```

GET /roles/:id
Returns one role with its permissions.

Permissions:
- requires the permission 'manage_users'

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `id` | `string` |

###### Returns

`Promise`\<`object` & `object` \| `null`\>

##### setPermissions()

```ts
setPermissions(id, dto): Promise<object & object | null>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `id` | `number` |
| `dto` | [`SetRolePermissionsDto`](dto/set-role-permissions.dto.md#setrolepermissionsdto) |

###### Returns

`Promise`\<`object` & `object` \| `null`\>
