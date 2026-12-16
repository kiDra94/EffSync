---
description: "contexts/identity-access/domain/role-permissions in EffSync's backend code: its exports and their doc comments."
---

# contexts/identity-access/domain/role-permissions

## Enumerations

### RoleName

The role names, as stored in the `roles` table.

#### Enumeration Members

| Enumeration Member | Value |
| ------ | ------ |
| <a id="enumeration-member-admin"></a> `ADMIN` | `"Admin"` |
| <a id="enumeration-member-student"></a> `STUDENT` | `"Student"` |
| <a id="enumeration-member-superuser"></a> `SUPERUSER` | `"Superuser"` |
| <a id="enumeration-member-teacher"></a> `TEACHER` | `"Teacher"` |

## Variables

### PRIVILEGED\_ROLES

```ts
const PRIVILEGED_ROLES: readonly RoleName[];
```

Roles that may edit and delete everything.

***

### STAFF\_ROLES

```ts
const STAFF_ROLES: readonly RoleName[];
```

Roles that grade submissions and read documents beyond their own. Teachers
see only their visible tasks (decision I5) and those tasks' documents
(#174 SR8, decision S3); Admin and Superuser see everything.

## Functions

### getPermissionsForRole()

```ts
function getPermissionsForRole(roleName): string[];
```

Helper that returns the permissions of a role

#### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `roleName` | `string` | the name of the role |

#### Returns

`string`[]

array of permission names

***

### isRoleIn()

```ts
function isRoleIn(role, roles): boolean;
```

Compares a role name case-insensitively with a list of roles. The JWT
carries the user's first role in lower case (auth.service.ts login).

#### Parameters

| Parameter | Type |
| ------ | ------ |
| `role` | `string` \| `null` \| `undefined` |
| `roles` | readonly [`RoleName`](#rolename)[] |

#### Returns

`boolean`
