---
description: "contexts/identity-access/presentation/dto/set-role-permissions.dto in EffSync's backend code: its exports and their doc comments."
---

# contexts/identity-access/presentation/dto/set-role-permissions.dto

## Classes

### SetRolePermissionsDto

PUT /roles/:id/permissions (T77, decision Q18, M35): the role's whole permission set.

#### Constructors

##### Constructor

```ts
new SetRolePermissionsDto(): SetRolePermissionsDto;
```

###### Returns

[`SetRolePermissionsDto`](#setrolepermissionsdto)

#### Properties

| Property | Type | Description |
| ------ | ------ | ------ |
| <a id="property-permissions"></a> `permissions` | `RolePermissionEntryDto`[] | Every permission the role has afterwards; one that is left out is taken away. |
