---
description: "contexts/identity-access/application/permissions.service in EffSync's backend code: its exports and their doc comments."
---

# contexts/identity-access/application/permissions.service

## Classes

### PermissionsService

PermissionChecker Service

Distinguishes between:
- ROLE: binary, no validity period (e.g. RoleName.TEACHER, RoleName.ADMIN)
- PERMISSION: binary with flags (READ=4, WRITE=2, EXECUTE=1), with a validity period

#### Constructors

##### Constructor

```ts
new PermissionsService(permissions): PermissionsService;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `permissions` | [`PermissionRepository`](ports/access.repositories.md#abstract-permissionrepository) |

###### Returns

[`PermissionsService`](#permissionsservice)

#### Methods

##### findAll()

```ts
findAll(): Promise<(object & object)[]>;
```

Returns all available permissions

###### Returns

`Promise`\<(`object` & `object`)[]\>

##### findOne()

```ts
findOne(permissionId): Promise<object & object | null>;
```

Returns one permission with its details

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `permissionId` | `number` |

###### Returns

`Promise`\<`object` & `object` \| `null`\>

##### getExpiringPermissions()

```ts
getExpiringPermissions(userId, daysUntilExpiry?): Promise<object[]>;
```

Returns expired permissions (for notifications)

###### Parameters

| Parameter | Type | Default value |
| ------ | ------ | ------ |
| `userId` | `number` | `undefined` |
| `daysUntilExpiry?` | `number` | `7` |

###### Returns

`Promise`\<`object`[]\>

##### getUserRoles()

```ts
getUserRoles(userId): Promise<string[]>;
```

Returns all roles of a user

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `userId` | `number` |

###### Returns

`Promise`\<`string`[]\>

##### hasAllPermissions()

```ts
hasAllPermissions(
   userId, 
   permissionNames, 
   requiredFlag?
): Promise<boolean>;
```

Checks several permissions (AND logic - all must hold)

###### Parameters

| Parameter | Type | Default value |
| ------ | ------ | ------ |
| `userId` | `number` | `undefined` |
| `permissionNames` | `string`[] | `undefined` |
| `requiredFlag?` | [`PermissionFlag`](../domain/permission-flag.md#permissionflag) | `PermissionFlag.READ` |

###### Returns

`Promise`\<`boolean`\>

##### hasAnyPermission()

```ts
hasAnyPermission(
   userId, 
   permissionNames, 
   requiredFlag?
): Promise<boolean>;
```

Checks several permissions (OR logic - at least one must hold)

###### Parameters

| Parameter | Type | Default value |
| ------ | ------ | ------ |
| `userId` | `number` | `undefined` |
| `permissionNames` | `string`[] | `undefined` |
| `requiredFlag?` | [`PermissionFlag`](../domain/permission-flag.md#permissionflag) | `PermissionFlag.READ` |

###### Returns

`Promise`\<`boolean`\>

##### hasAnyRole()

```ts
hasAnyRole(userId, roleNames): Promise<boolean>;
```

Checks with one query whether the user has at least one of the roles (T92).

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `userId` | `number` |
| `roleNames` | readonly [`RoleName`](../domain/role-permissions.md#rolename)[] |

###### Returns

`Promise`\<`boolean`\>

##### hasPermission()

```ts
hasPermission(
   userId, 
   permissionName, 
   requiredFlag?
): Promise<boolean>;
```

Checks whether the user has a PERMISSION (validity period and flags checked)
Checks DIRECT permissions AND permissions through roles

###### Parameters

| Parameter | Type | Default value | Description |
| ------ | ------ | ------ | ------ |
| `userId` | `number` | `undefined` | User ID |
| `permissionName` | `string` | `undefined` | e.g. 'create_task', 'edit_grades' |
| `requiredFlag?` | [`PermissionFlag`](../domain/permission-flag.md#permissionflag) | `PermissionFlag.READ` | the required flag (READ, WRITE, EXECUTE) |

###### Returns

`Promise`\<`boolean`\>

true if the permission is active and has the flag

##### hasRole()

```ts
hasRole(userId, roleName): Promise<boolean>;
```

Checks whether the user has a ROLE (simple and fast)
Roles have NO validity periods!

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `userId` | `number` |
| `roleName` | [`RoleName`](../domain/role-permissions.md#rolename) |

###### Returns

`Promise`\<`boolean`\>

##### usersWithAnyRole()

```ts
usersWithAnyRole(userIds, roleNames): Promise<Set<number>>;
```

The users among `userIds` who hold at least one of the roles, in one
query (review of M38: not one per member of a list).

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `userIds` | `number`[] |
| `roleNames` | readonly [`RoleName`](../domain/role-permissions.md#rolename)[] |

###### Returns

`Promise`\<`Set`\<`number`\>\>
