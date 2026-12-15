---
description: "contexts/identity-access/application/ports/access.repositories in EffSync's backend code: its exports and their doc comments."
---

# contexts/identity-access/application/ports/access.repositories

## Classes

### `abstract` PermissionRepository

Reads for permission checks (PermissionsService).

#### Extended by

- [`PrismaPermissionRepository`](../../infrastructure/persistence/prisma-access.repositories.md#prismapermissionrepository)

#### Constructors

##### Constructor

```ts
new PermissionRepository(): PermissionRepository;
```

###### Returns

[`PermissionRepository`](#abstract-permissionrepository)

#### Methods

##### countUserRolesNamed()

```ts
abstract countUserRolesNamed(userId, roleNames): Promise<number>;
```

How many of these roles the user has, the names compared without case.

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `userId` | `number` |
| `roleNames` | readonly `string`[] |

###### Returns

`Promise`\<`number`\>

##### findAllPermissions()

```ts
abstract findAllPermissions(): Promise<(object & object)[]>;
```

###### Returns

`Promise`\<(`object` & `object`)[]\>

##### findGrants()

```ts
abstract findGrants(userId, permissionNames): Promise<PermissionGrant[]>;
```

Per asked name: the user's direct grant (with its validity period) and
the grant through the user's first role that has it, in one query (M37:
it took six on every request). "First" is the lowest role id, then
permission id.

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `userId` | `number` |
| `permissionNames` | `string`[] |

###### Returns

`Promise`\<[`PermissionGrant`](identity-records.md#permissiongrant)[]\>

##### findPermission()

```ts
abstract findPermission(permissionId): Promise<object & object | null>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `permissionId` | `number` |

###### Returns

`Promise`\<`object` & `object` \| `null`\>

##### findPermissionsOfUser()

```ts
abstract findPermissionsOfUser(userId): Promise<(object & object)[]>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `userId` | `number` |

###### Returns

`Promise`\<(`object` & `object`)[]\>

##### findUserIdsWithRoles()

```ts
abstract findUserIdsWithRoles(userIds, roleNames): Promise<number[]>;
```

The ids of the users among `userIds` holding one of the roles (M38).

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `userIds` | `number`[] |
| `roleNames` | readonly `string`[] |

###### Returns

`Promise`\<`number`[]\>

##### findUserRoles()

```ts
abstract findUserRoles(userId): Promise<(object & object)[]>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `userId` | `number` |

###### Returns

`Promise`\<(`object` & `object`)[]\>

***

### `abstract` RoleRepository

Roles with their permissions (RolesService).

#### Extended by

- [`PrismaRoleRepository`](../../infrastructure/persistence/prisma-access.repositories.md#prismarolerepository)

#### Constructors

##### Constructor

```ts
new RoleRepository(): RoleRepository;
```

###### Returns

[`RoleRepository`](#abstract-rolerepository)

#### Methods

##### findAll()

```ts
abstract findAll(): Promise<(object & object)[]>;
```

###### Returns

`Promise`\<(`object` & `object`)[]\>

##### findOne()

```ts
abstract findOne(roleId): Promise<object & object | null>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `roleId` | `number` |

###### Returns

`Promise`\<`object` & `object` \| `null`\>

##### findPermissionsByIds()

```ts
abstract findPermissionsByIds(permissionIds): Promise<object[]>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `permissionIds` | `number`[] |

###### Returns

`Promise`\<`object`[]\>

##### replacePermissions()

```ts
abstract replacePermissions(roleId, entries): Promise<void>;
```

The role's permissions become exactly these, and each entry with flags
gives its permission those flags (decision I2), in one transaction (M35).

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `roleId` | `number` |
| `entries` | [`RolePermissionEntry`](#rolepermissionentry)[] |

###### Returns

`Promise`\<`void`\>

## Interfaces

### RolePermissionEntry

One permission of a role in the system configuration (M35); without
`flags` the permission keeps its own (decision I2: they are the
permission's, for every role).

#### Properties

| Property | Type |
| ------ | ------ |
| <a id="property-flags"></a> `flags?` | `number` |
| <a id="property-permission-id"></a> `permission_id` | `number` |
