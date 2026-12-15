---
description: "contexts/identity-access/presentation/security/roles.decorator in EffSync's backend code: its exports and their doc comments."
---

# contexts/identity-access/presentation/security/roles.decorator

## Variables

### ROLES\_KEY

```ts
const ROLES_KEY: "roles" = "roles";
```

The metadata key under which Roles stores an endpoint's roles.

## Functions

### Roles()

```ts
function Roles(...roles): CustomDecorator<string>;
```

The roles an endpoint requires, checked by RolesGuard; one of them is
enough, and none means RolesGuard lets everyone through.

```ts
@Get()
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(RoleName.TEACHER, RoleName.ADMIN)
async findAll() {
  // only a Teacher or an Admin gets here
}
```

#### Parameters

| Parameter | Type |
| ------ | ------ |
| ...`roles` | [`RoleName`](../../domain/role-permissions.md#rolename)[] |

#### Returns

`CustomDecorator`\<`string`\>
