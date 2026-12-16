---
description: "contexts/identity-access/application/ports/identity-records in EffSync's backend code: its exports and their doc comments."
---

# contexts/identity-access/application/ports/identity-records

## Interfaces

### PermissionGrant

A grant of a permission name to a user, directly or through a role (M37).

#### Properties

| Property | Type | Description |
| ------ | ------ | ------ |
| <a id="property-flags"></a> `flags` | `number` | - |
| <a id="property-name"></a> `name` | `string` | - |
| <a id="property-valid-from"></a> `valid_from` | `Date` \| `null` | Only direct grants have a validity period. |
| <a id="property-valid-to"></a> `valid_to` | `Date` \| `null` | - |
| <a id="property-via"></a> `via` | `"user"` \| `"role"` | - |

## Type Aliases

### PermissionRecord

```ts
type PermissionRecord = Prisma.permissionsGetPayload<object>;
```

A permission's row.

***

### PermissionWithAssignments

```ts
type PermissionWithAssignments = Prisma.permissionsGetPayload<{
  include: {
     roles_permissions: {
        include: {
           roles: true;
        };
     };
     user_permissions: true;
  };
}>;
```

A permission with the roles and users it is given to.

***

### RoleRecord

```ts
type RoleRecord = Prisma.rolesGetPayload<object>;
```

A role's row.

***

### RoleWithPermissions

```ts
type RoleWithPermissions = Prisma.rolesGetPayload<{
  include: {
     roles_permissions: {
        include: {
           permissions: true;
        };
     };
  };
}>;
```

A role with its permissions.

***

### UserForChat

```ts
type UserForChat = Prisma.usersGetPayload<{
  select: {
     firstname: true;
     lastname: true;
     user_avatars: typeof AVATAR_VERSION;
     user_id: true;
     username: true;
  };
}>;
```

A user as the chat's people picker shows them.

***

### UserPermissionRecord

```ts
type UserPermissionRecord = Prisma.user_permissionsGetPayload<object>;
```

A direct grant's row.

***

### UserPermissionWithPermission

```ts
type UserPermissionWithPermission = Prisma.user_permissionsGetPayload<{
  include: {
     permissions: true;
  };
}>;
```

A direct grant with its permission.

***

### UserRecord

```ts
type UserRecord = users;
```

A user's row; the password hash and Google id are left out unless a query
asks for them.

***

### UserRoleRecord

```ts
type UserRoleRecord = Prisma.user_rolesGetPayload<object>;
```

A role assignment's row.

***

### UserRoleWithRole

```ts
type UserRoleWithRole = Prisma.user_rolesGetPayload<{
  include: {
     roles: true;
  };
}>;
```

A user's role assignment with the role.

***

### UserRoleWithRolePermissions

```ts
type UserRoleWithRolePermissions = Prisma.user_rolesGetPayload<{
  include: {
     roles: {
        include: {
           roles_permissions: {
              include: {
                 permissions: true;
              };
           };
        };
     };
  };
}>;
```

A user's role assignment with the role's permissions.

***

### UserSummary

```ts
type UserSummary = Prisma.usersGetPayload<{
  select: {
     email: true;
     firstname: true;
     lastname: true;
     user_avatars: typeof AVATAR_VERSION;
     user_id: true;
     user_roles: typeof ROLE_NAMES;
     username: true;
  };
}>;
```

A user in the administration's list: name, e-mail, avatar version and role
names.

***

### UserWithAccess

```ts
type UserWithAccess = Prisma.usersGetPayload<{
  select: {
     email: true;
     firstname: true;
     lastname: true;
     user_avatars: typeof AVATAR_VERSION;
     user_id: true;
     user_permissions: {
        include: {
           permissions: true;
        };
     };
     user_roles: {
        include: {
           roles: true;
        };
     };
     user_two_factor: {
        select: {
           enabled_at: true;
        };
     };
     username: true;
  };
}>;
```

A user with their roles, direct permissions and whether two-factor sign-in is
on.

***

### UserWithRoles

```ts
type UserWithRoles = Prisma.usersGetPayload<{
  include: {
     user_roles: {
        include: {
           roles: true;
        };
     };
  };
}>;
```

A user with their roles.
