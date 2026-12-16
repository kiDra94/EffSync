---
description: "contexts/identity-access/presentation/security/roles.guard in EffSync's backend code: its exports and their doc comments."
---

# contexts/identity-access/presentation/security/roles.guard

## Classes

### RolesGuard

RolesGuard - role-based access control (T92)

Used together with the @Roles() decorator, between JwtAuthGuard and
PermissionsGuard, so the check order is token → role → permission (T97).

Example:
@UseGuards(JwtAuthGuard, RolesGuard, PermissionsGuard)
@Roles(RoleName.TEACHER, RoleName.ADMIN)
async findAll() \{ ... \}

Only users with the role Teacher OR Admin can access this method.

#### Implements

- `CanActivate`

#### Constructors

##### Constructor

```ts
new RolesGuard(reflector, permissionsService): RolesGuard;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `reflector` | `Reflector` |
| `permissionsService` | [`PermissionsService`](../../application/permissions.service.md#permissionsservice) |

###### Returns

[`RolesGuard`](#rolesguard)

#### Methods

##### canActivate()

```ts
canActivate(context): Promise<boolean>;
```

###### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `context` | `ExecutionContext` | Current execution context. Provides access to details about the current request pipeline. |

###### Returns

`Promise`\<`boolean`\>

Value indicating whether or not the current request is allowed to
proceed.

###### Implementation of

`CanActivate.canActivate`
