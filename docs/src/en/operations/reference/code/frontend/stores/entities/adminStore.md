---
description: "stores/entities/adminStore in EffSync's frontend code: its exports and their doc comments."
---

# stores/entities/adminStore

## Variables

### useAdminStore

```ts
const useAdminStore: SetupStoreDefinition<"admin", {
  assignPermission: (userId, permissionId, validFrom, validTo) => Promise<any>;
  assignRole: (userId, roleId) => Promise<any>;
  createUser: (data) => Promise<any>;
  deleteUser: (userId) => Promise<any>;
  fetchMyRoles: () => Promise<any>;
  fetchPermissions: () => Promise<any>;
  fetchRoles: () => Promise<any>;
  fetchUsers: () => Promise<any>;
  removePermission: (userId, permissionId) => Promise<any>;
  removeRole: (userId, roleId) => Promise<any>;
  resetTwoFactor: (userId) => Promise<void>;
  setRolePermissions: (roleId, permissions) => Promise<any>;
  updateUser: (userId, changes) => Promise<any>;
}>;
```

The admin view's users, roles and permissions (M25, decision Q19).
