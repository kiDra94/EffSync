---
description: "contexts/identity-access/presentation/security/permissions.decorator in EffSync's backend code: its exports and their doc comments."
---

# contexts/identity-access/presentation/security/permissions.decorator

## Variables

### PERMISSION\_FLAG\_KEY

```ts
const PERMISSION_FLAG_KEY: "permission_flag" = "permission_flag";
```

The metadata key under which Permissions stores the flag it needs.

***

### PERMISSIONS\_KEY

```ts
const PERMISSIONS_KEY: "permissions" = "permissions";
```

@Permissions() Decorator

Used together with PermissionsGuard.
Defines the permissions an endpoint requires.

Examples:
@Permissions('create_tasks')
@Permissions('edit_tasks', 'delete_tasks')

Usage in a controller:
@Post()
@UseGuards(JwtAuthGuard, PermissionsGuard)
@Permissions('create_tasks', 'edit_tasks')
async create(@Body() dto: CreateTaskDto) \{
  // Only users with ALL permissions (create_tasks AND edit_tasks) can call this endpoint
  // Validity periods are checked automatically!
\}

IMPORTANT:
- Expired permissions (valid_to \< NOW) are treated as invalid
- Permissions that are not yet valid (valid_from \> NOW) are treated as invalid

## Functions

### Permissions()

```ts
function Permissions(permission, ...rest): ComposedDecorator;
```

At least one permission name (T54: no endpoint without a permission), and
optionally the flag it needs (T94), e.g.
`@Permissions("edit_tasks", PermissionFlag.WRITE)`. Without a flag: READ.

#### Parameters

| Parameter | Type |
| ------ | ------ |
| `permission` | `string` |
| ...`rest` | ( \| `string` \| [`PermissionFlag`](../../domain/permission-flag.md#permissionflag))[] |

#### Returns

`ComposedDecorator`
