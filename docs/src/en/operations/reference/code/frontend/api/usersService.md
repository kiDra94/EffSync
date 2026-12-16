---
description: "api/usersService in EffSync's frontend code: its exports and their doc comments."
---

# api/usersService

## Variables

### usersApi

```ts
const usersApi: object;
```

Users API Service

Manages users, roles and permissions

#### Type Declaration

| Name | Type | Description |
| ------ | ------ | ------ |
| `addPermissionToUser()` | (`userId`, `data`) => `Promise`\<`AxiosResponse`\<`any`, `any`, \{ \}, `any`\>\> | Adds a permission to a user POST /users/:id/permissions Body: \{ permission_id: number, valid_from?: string, valid_to?: string \} |
| `addRoleToUser()` | (`userId`, `data`) => `Promise`\<`AxiosResponse`\<`any`, `any`, \{ \}, `any`\>\> | Assigns a role to a user POST /users/:id/roles Body: \{ role_id: number \} |
| `deleteUser()` | (`id`) => `Promise`\<`AxiosResponse`\<`any`, `any`, \{ \}, `any`\>\> | Deletes a user DELETE /users/:id |
| `getAll()` | () => `Promise`\<`AxiosResponse`\<`any`, `any`, \{ \}, `any`\>\> | Returns all users GET /users |
| `getAllForSelection()` | () => `Promise`\<`AxiosResponse`\<`any`, `any`, \{ \}, `any`\>\> | Returns all users for a selection/dropdown, without a permission requirement GET /users/for-chat |
| `getAllPermissions()` | () => `Promise`\<`AxiosResponse`\<`any`, `any`, \{ \}, `any`\>\> | Returns all available permissions GET /permissions (or similar) |
| `getAllRoles()` | () => `Promise`\<`AxiosResponse`\<`any`, `any`, \{ \}, `any`\>\> | Returns all available roles GET /roles (or similar) |
| `getMyPermissions()` | () => `Promise`\<`AxiosResponse`\<`any`, `any`, \{ \}, `any`\>\> | Returns all roles and permissions of the current user GET /users/me/permissions |
| `getProfile()` | () => `Promise`\<`AxiosResponse`\<`any`, `any`, \{ \}, `any`\>\> | Returns the current user's profile GET /users/profile |
| `getUser()` | (`id`) => `Promise`\<`AxiosResponse`\<`any`, `any`, \{ \}, `any`\>\> | Returns one user GET /users/:id |
| `getUserPermissions()` | (`userId`) => `Promise`\<`AxiosResponse`\<`any`, `any`, \{ \}, `any`\>\> | Returns the roles and permissions of a given user GET /users/:id/permissions |
| `removePermissionFromUser()` | (`userId`, `permissionId`) => `Promise`\<`AxiosResponse`\<`any`, `any`, \{ \}, `any`\>\> | Removes a permission from a user DELETE /users/:id/permissions/:permissionId |
| `removeRoleFromUser()` | (`userId`, `roleId`) => `Promise`\<`AxiosResponse`\<`any`, `any`, \{ \}, `any`\>\> | Removes a role from a user DELETE /users/:id/roles/:roleId |
| `updateUser()` | (`id`, `data`) => `Promise`\<`AxiosResponse`\<`any`, `any`, \{ \}, `any`\>\> | Updates a user PATCH /users/:id |
