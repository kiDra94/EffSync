---
description: "contexts/identity-access/application/role-names in EffSync's backend code: its exports and their doc comments."
---

# contexts/identity-access/application/role-names

## Variables

### ROLE\_NAMES

```ts
const ROLE_NAMES: object;
```

#153 FG3 (G6): a user's role names, read by role id like the login (review
M37), and sent as a plain list (decision P4).

#### Type Declaration

| Name | Type | Default value |
| ------ | ------ | ------ |
| <a id="property-orderby"></a> `orderBy` | `object` | - |
| `orderBy.role_id` | `"asc"` | `"asc"` |
| <a id="property-select"></a> `select` | `object` | - |
| `select.roles` | `object` | - |
| `select.roles.select` | `object` | - |
| `select.roles.select.name` | `true` | `true` |

## Functions

### withRoleNames()

```ts
function withRoleNames<T>(__namedParameters): Omit<T, "user_roles"> & object;
```

The user with `roles: string[]` instead of the nested role rows.

#### Type Parameters

| Type Parameter |
| ------ |
| <a id="type-parameter-t"></a> `T` *extends* `WithRoleRows` |

#### Parameters

| Parameter | Type |
| ------ | ------ |
| `__namedParameters` | `T` |

#### Returns

`Omit`\<`T`, `"user_roles"`\> & `object`
