---
description: "contexts/identity-access/infrastructure/persistence/prisma-access.repositories in EffSync's backend code: its exports and their doc comments."
---

# contexts/identity-access/infrastructure/persistence/prisma-access.repositories

## Classes

### PrismaPermissionRepository

PermissionRepository on Prisma; the queries are the ones PermissionsService made before M11.

#### Extends

- [`PermissionRepository`](../../application/ports/access.repositories.md#abstract-permissionrepository)

#### Constructors

##### Constructor

```ts
new PrismaPermissionRepository(prisma): PrismaPermissionRepository;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `prisma` | [`PrismaService`](../../../../shared/infrastructure/prisma/prisma.service.md#prismaservice) |

###### Returns

[`PrismaPermissionRepository`](#prismapermissionrepository)

###### Overrides

[`PermissionRepository`](../../application/ports/access.repositories.md#abstract-permissionrepository).[`constructor`](../../application/ports/access.repositories.md#constructor)

#### Methods

##### countUserRolesNamed()

```ts
countUserRolesNamed(userId, roleNames): PrismaPromise<number>;
```

How many of these roles the user has, the names compared without case.

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `userId` | `number` |
| `roleNames` | readonly `string`[] |

###### Returns

`PrismaPromise`\<`number`\>

###### Overrides

[`PermissionRepository`](../../application/ports/access.repositories.md#abstract-permissionrepository).[`countUserRolesNamed`](../../application/ports/access.repositories.md#countuserrolesnamed)

##### findAllPermissions()

```ts
findAllPermissions(): PrismaPromise<(object & object)[]>;
```

###### Returns

`PrismaPromise`\<(`object` & `object`)[]\>

###### Overrides

[`PermissionRepository`](../../application/ports/access.repositories.md#abstract-permissionrepository).[`findAllPermissions`](../../application/ports/access.repositories.md#findallpermissions)

##### findGrants()

```ts
findGrants(userId, permissionNames): 
  | Promise<never[]>
| PrismaPromise<PermissionGrant[]>;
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

  \| `Promise`\<`never`[]\>
  \| `PrismaPromise`\<[`PermissionGrant`](../../application/ports/identity-records.md#permissiongrant)[]\>

###### Overrides

[`PermissionRepository`](../../application/ports/access.repositories.md#abstract-permissionrepository).[`findGrants`](../../application/ports/access.repositories.md#findgrants)

##### findPermission()

```ts
findPermission(permissionId): Prisma__permissionsClient<object & object | null, null, DefaultArgs, PrismaOptions>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `permissionId` | `number` |

###### Returns

`Prisma__permissionsClient`\<`object` & `object` \| `null`, `null`, `DefaultArgs`, `PrismaOptions`\>

###### Overrides

[`PermissionRepository`](../../application/ports/access.repositories.md#abstract-permissionrepository).[`findPermission`](../../application/ports/access.repositories.md#findpermission)

##### findPermissionsOfUser()

```ts
findPermissionsOfUser(userId): PrismaPromise<(object & object)[]>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `userId` | `number` |

###### Returns

`PrismaPromise`\<(`object` & `object`)[]\>

###### Overrides

[`PermissionRepository`](../../application/ports/access.repositories.md#abstract-permissionrepository).[`findPermissionsOfUser`](../../application/ports/access.repositories.md#findpermissionsofuser)

##### findUserIdsWithRoles()

```ts
findUserIdsWithRoles(userIds, roleNames): Promise<number[]>;
```

The ids of the users among `userIds` holding one of the roles (M38).

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `userIds` | `number`[] |
| `roleNames` | readonly `string`[] |

###### Returns

`Promise`\<`number`[]\>

###### Overrides

[`PermissionRepository`](../../application/ports/access.repositories.md#abstract-permissionrepository).[`findUserIdsWithRoles`](../../application/ports/access.repositories.md#finduseridswithroles)

##### findUserRoles()

```ts
findUserRoles(userId): PrismaPromise<(object & object)[]>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `userId` | `number` |

###### Returns

`PrismaPromise`\<(`object` & `object`)[]\>

###### Overrides

[`PermissionRepository`](../../application/ports/access.repositories.md#abstract-permissionrepository).[`findUserRoles`](../../application/ports/access.repositories.md#finduserroles)

***

### PrismaRoleRepository

RoleRepository on Prisma (queries of RolesService before M11).

#### Extends

- [`RoleRepository`](../../application/ports/access.repositories.md#abstract-rolerepository)

#### Constructors

##### Constructor

```ts
new PrismaRoleRepository(prisma): PrismaRoleRepository;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `prisma` | [`PrismaService`](../../../../shared/infrastructure/prisma/prisma.service.md#prismaservice) |

###### Returns

[`PrismaRoleRepository`](#prismarolerepository)

###### Overrides

[`RoleRepository`](../../application/ports/access.repositories.md#abstract-rolerepository).[`constructor`](../../application/ports/access.repositories.md#constructor-1)

#### Methods

##### findAll()

```ts
findAll(): PrismaPromise<(object & object)[]>;
```

###### Returns

`PrismaPromise`\<(`object` & `object`)[]\>

###### Overrides

[`RoleRepository`](../../application/ports/access.repositories.md#abstract-rolerepository).[`findAll`](../../application/ports/access.repositories.md#findall)

##### findOne()

```ts
findOne(roleId): Prisma__rolesClient<object & object | null, null, DefaultArgs, PrismaOptions>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `roleId` | `number` |

###### Returns

`Prisma__rolesClient`\<`object` & `object` \| `null`, `null`, `DefaultArgs`, `PrismaOptions`\>

###### Overrides

[`RoleRepository`](../../application/ports/access.repositories.md#abstract-rolerepository).[`findOne`](../../application/ports/access.repositories.md#findone)

##### findPermissionsByIds()

```ts
findPermissionsByIds(permissionIds): PrismaPromise<object[]>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `permissionIds` | `number`[] |

###### Returns

`PrismaPromise`\<`object`[]\>

###### Overrides

[`RoleRepository`](../../application/ports/access.repositories.md#abstract-rolerepository).[`findPermissionsByIds`](../../application/ports/access.repositories.md#findpermissionsbyids)

##### replacePermissions()

```ts
replacePermissions(roleId, entries): Promise<void>;
```

The role's permissions become exactly these, and each entry with flags
gives its permission those flags (decision I2), in one transaction (M35).

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `roleId` | `number` |
| `entries` | [`RolePermissionEntry`](../../application/ports/access.repositories.md#rolepermissionentry)[] |

###### Returns

`Promise`\<`void`\>

###### Overrides

[`RoleRepository`](../../application/ports/access.repositories.md#abstract-rolerepository).[`replacePermissions`](../../application/ports/access.repositories.md#replacepermissions)
