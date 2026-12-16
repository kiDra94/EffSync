---
description: "api/adminService in EffSync's frontend code: its exports and their doc comments."
---

# api/adminService

## Variables

### adminService

```ts
const adminService: object;
```

Admin service for managing users, roles and permissions

#### Type Declaration

| Name | Type | Description |
| ------ | ------ | ------ |
| `assignPermissionToUser()` | ( `userId`, `permissionId`, `validFrom?`, `validTo?` ) => `Promise`\<`any`\> | Assigns a permission to a user |
| `assignRoleToUser()` | (`userId`, `roleId`) => `Promise`\<`any`\> | Assigns a role to a user |
| `createUser()` | (`data`) => `Promise`\<`any`\> | - |
| `deleteUser()` | (`userId`) => `Promise`\<`any`\> | - |
| `getAllPermissions()` | () => `Promise`\<`any`\> | Returns all available permissions |
| `getAllRoles()` | () => `Promise`\<`any`\> | Returns all available roles |
| `getAllUsers()` | () => `Promise`\<`any`\> | Returns all users |
| `getMyRoleNames()` | () => `Promise`\<`any`\> | - |
| `getUserWithPermissions()` | (`userId`) => `Promise`\<`any`\> | Returns one user with their permissions and roles |
| `removePermissionFromUser()` | (`userId`, `permissionId`) => `Promise`\<`any`\> | Removes a permission from a user |
| `removeRoleFromUser()` | (`userId`, `roleId`) => `Promise`\<`any`\> | Removes a role from a user |
| `resetTwoFactor()` | (`userId`) => `Promise`\<`void`\> | - |
| `setRolePermissions()` | (`roleId`, `permissions`) => `Promise`\<`any`\> | - |
| `updateUser()` | (`userId`, `changes`) => `Promise`\<`any`\> | - |
