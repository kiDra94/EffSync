---
description: "contexts/identity-access/presentation/security/permissions.guard in EffSync's backend code: its exports and their doc comments."
---

# contexts/identity-access/presentation/security/permissions.guard

## Classes

### PermissionsGuard

PermissionsGuard - permission-based access control (with flags and validity periods)

Used together with the @Permissions() decorator.

Example:
@Post()
@UseGuards(JwtAuthGuard, PermissionsGuard)
@Permissions('edit_tasks')
async create(@Body() dto: CreateTaskDto) \{ ... \}

Only users with the permission 'edit_tasks' can access this method.
The permission's validity period is checked as well (valid_from, valid_to).

#### Implements

- `CanActivate`

#### Constructors

##### Constructor

```ts
new PermissionsGuard(reflector, permissionsService): PermissionsGuard;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `reflector` | `Reflector` |
| `permissionsService` | [`PermissionsService`](../../application/permissions.service.md#permissionsservice) |

###### Returns

[`PermissionsGuard`](#permissionsguard)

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
