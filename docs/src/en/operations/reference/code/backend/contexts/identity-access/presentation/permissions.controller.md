---
description: "contexts/identity-access/presentation/permissions.controller in EffSync's backend code: its exports and their doc comments."
---

# contexts/identity-access/presentation/permissions.controller

## Classes

### PermissionsController

The routes of /api/permissions: the catalog of permissions.

#### Constructors

##### Constructor

```ts
new PermissionsController(permissionsService): PermissionsController;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `permissionsService` | [`PermissionsService`](../application/permissions.service.md#permissionsservice) |

###### Returns

[`PermissionsController`](#permissionscontroller)

#### Methods

##### findAll()

```ts
findAll(): Promise<(object & object)[]>;
```

GET /permissions
Returns all available permissions.

Permissions:
- requires the permission 'manage_users'

###### Returns

`Promise`\<(`object` & `object`)[]\>

##### findOne()

```ts
findOne(id): Promise<object & object | null>;
```

GET /permissions/:id
Returns one permission with its details.

Permissions:
- requires the permission 'manage_users'

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `id` | `string` |

###### Returns

`Promise`\<`object` & `object` \| `null`\>
