---
description: "contexts/identity-access/presentation/users.controller in EffSync's backend code: its exports and their doc comments."
---

# contexts/identity-access/presentation/users.controller

## Classes

### UsersController

The routes of /api/users: the administration's user accounts, and /me for the
user's own profile and settings.

#### Constructors

##### Constructor

```ts
new UsersController(
   usersService, 
   twoFactor, 
   settings, 
   avatars
): UsersController;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `usersService` | [`UsersService`](../application/users.service.md#usersservice) |
| `twoFactor` | [`TwoFactorService`](../application/two-factor.service.md#twofactorservice) |
| `settings` | [`UserSettingsService`](../application/user-settings.service.md#usersettingsservice) |
| `avatars` | [`AvatarService`](../application/avatar.service.md#avatarservice) |

###### Returns

[`UsersController`](#userscontroller)

#### Methods

##### addPermissionToUser()

```ts
addPermissionToUser(
   userId, 
   dto, 
   req
): Promise<object & object>;
```

POST /users/:id/permissions
Adds a new permission to a user.

Body:
\{
  "permission_id": 4,
  "valid_from": "2026-03-25",  // Optional
  "valid_to": "2026-07-31"     // Optional
\}

Permissions:
- requires the permission 'manage_users'

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `userId` | `string` |
| `dto` | \{ `permission_id`: `number`; `valid_from?`: `string`; `valid_to?`: `string`; \} |
| `dto.permission_id` | `number` |
| `dto.valid_from?` | `string` |
| `dto.valid_to?` | `string` |
| `req` | [`AuthenticatedRequest`](security/authenticated-request.md#authenticatedrequest) |

###### Returns

`Promise`\<`object` & `object`\>

##### addRoleToUser()

```ts
addRoleToUser(
   userId, 
   dto, 
   req
): Promise<object & object>;
```

POST /users/:id/roles
Assigns a role to a user.

Body:
\{
  "role_id": 3
\}

Permissions:
- requires the permission 'manage_users'

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `userId` | `string` |
| `dto` | \{ `role_id`: `number`; \} |
| `dto.role_id` | `number` |
| `req` | [`AuthenticatedRequest`](security/authenticated-request.md#authenticatedrequest) |

###### Returns

`Promise`\<`object` & `object`\>

##### create()

```ts
create(createUserDto): Promise<PublicUser>;
```

POST /users
Creates a new user.

Permissions:
- requires the permission 'manage_users'

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `createUserDto` | [`CreateUserDto`](dto/create-user.dto.md#createuserdto) |

###### Returns

`Promise`\<`PublicUser`\>

##### findAll()

```ts
findAll(): Promise<object[]>;
```

GET /users
Returns all users.

Permissions:
- requires the permission 'manage_users'

###### Returns

`Promise`\<`object`[]\>

##### findAllForChat()

```ts
findAllForChat(): Promise<(Omit<{
  firstname: string;
  lastname: string;
  user_avatars:   | {
     updated_at: Date;
   }
     | null;
  user_id: number;
  username: string;
}, "user_avatars"> & object)[]>;
```

GET /users/for-chat
Returns all users with minimal info for the chat (view_dashboard).

###### Returns

`Promise`\<(`Omit`\<\{
  `firstname`: `string`;
  `lastname`: `string`;
  `user_avatars`:   \| \{
     `updated_at`: `Date`;
   \}
     \| `null`;
  `user_id`: `number`;
  `username`: `string`;
\}, `"user_avatars"`\> & `object`)[]\>

##### findOne()

```ts
findOne(id): Promise<Omit<Omit<{
  email: string;
  firstname: string;
  lastname: string;
  user_avatars:   | {
     updated_at: Date;
   }
     | null;
  user_id: number;
  user_roles: object[];
  username: string;
}, "user_roles"> & object, "user_avatars"> & object>;
```

GET /users/:id
Returns one user.

Permissions:
- requires the permission 'manage_users'

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `id` | `string` |

###### Returns

`Promise`\<`Omit`\<`Omit`\<\{
  `email`: `string`;
  `firstname`: `string`;
  `lastname`: `string`;
  `user_avatars`:   \| \{
     `updated_at`: `Date`;
   \}
     \| `null`;
  `user_id`: `number`;
  `user_roles`: `object`[];
  `username`: `string`;
\}, `"user_roles"`\> & `object`, `"user_avatars"`\> & `object`\>

##### getMyPermissions()

```ts
getMyPermissions(req): Promise<{
  directPermissions: object[];
  rolePermissions: RolePermissionSummary[];
  roles: object[];
  userId: number;
}>;
```

GET /users/me/permissions
Returns all roles and permissions of the current user.

Requires the permission view_dashboard.

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `req` | [`AuthenticatedRequest`](security/authenticated-request.md#authenticatedrequest) |

###### Returns

`Promise`\<\{
  `directPermissions`: `object`[];
  `rolePermissions`: [`RolePermissionSummary`](../application/users.service.md#rolepermissionsummary)[];
  `roles`: `object`[];
  `userId`: `number`;
\}\>

##### getProfile()

```ts
getProfile(req): Promise<{
  email: string;
  firstname: string;
  id: number;
  lastname: string;
  profile_picture: string | null;
  role: string;
  userId: number;
  username: string;
}>;
```

GET /users/profile
Returns the current user's profile with role.

Requires the permission view_dashboard.

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `req` | [`AuthenticatedRequest`](security/authenticated-request.md#authenticatedrequest) |

###### Returns

`Promise`\<\{
  `email`: `string`;
  `firstname`: `string`;
  `id`: `number`;
  `lastname`: `string`;
  `profile_picture`: `string` \| `null`;
  `role`: `string`;
  `userId`: `number`;
  `username`: `string`;
\}\>

##### getSettings()

```ts
getSettings(req): Promise<UserSettings>;
```

GET /users/me/settings
The signed-in user's settings: the theme (T68, decision Q8f, M25) and the
language (#147 FE4, decision L2).

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `req` | [`AuthenticatedRequest`](security/authenticated-request.md#authenticatedrequest) |

###### Returns

`Promise`\<[`UserSettings`](../domain/user-settings.md#usersettings)\>

##### getUserPermissions()

```ts
getUserPermissions(id): Promise<{
  directPermissions: object[];
  rolePermissions: RolePermissionSummary[];
  roles: object[];
  userId: number;
}>;
```

GET /users/:id/permissions
Returns all roles and permissions of a given user.

Permissions:
- requires the permission 'manage_users'

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `id` | `string` |

###### Returns

`Promise`\<\{
  `directPermissions`: `object`[];
  `rolePermissions`: [`RolePermissionSummary`](../application/users.service.md#rolepermissionsummary)[];
  `roles`: `object`[];
  `userId`: `number`;
\}\>

##### remove()

```ts
remove(id, req): Promise<PublicUser>;
```

DELETE /users/:id
Deletes a user.

Permissions:
- requires the permission 'manage_users'

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `id` | `string` |
| `req` | [`AuthenticatedRequest`](security/authenticated-request.md#authenticatedrequest) |

###### Returns

`Promise`\<`PublicUser`\>

##### removePermissionFromUser()

```ts
removePermissionFromUser(
   userId, 
   permissionId, 
   req
): Promise<{
}>;
```

DELETE /users/:id/permissions/:permissionId
Removes a permission from a user.

Permissions:
- requires the permission 'manage_users'

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `userId` | `string` |
| `permissionId` | `string` |
| `req` | [`AuthenticatedRequest`](security/authenticated-request.md#authenticatedrequest) |

###### Returns

`Promise`\<\{
\}\>

##### removeRoleFromUser()

```ts
removeRoleFromUser(
   userId, 
   roleId, 
   req
): Promise<object & object>;
```

DELETE /users/:id/roles/:roleId
Removes a role from a user.

Permissions:
- requires the permission 'manage_users'

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `userId` | `string` |
| `roleId` | `string` |
| `req` | [`AuthenticatedRequest`](security/authenticated-request.md#authenticatedrequest) |

###### Returns

`Promise`\<`object` & `object`\>

##### resetTwoFactor()

```ts
resetTwoFactor(id, req): Promise<void>;
```

DELETE /users/:id/two-factor
The admin reset of a user's 2FA (decision Q8d, M32): deletes the secret,
so the user signs in with the password alone and can set it up again.

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `id` | `number` |
| `req` | [`AuthenticatedRequest`](security/authenticated-request.md#authenticatedrequest) |

###### Returns

`Promise`\<`void`\>

##### update()

```ts
update(
   id, 
   updateUserDto, 
   req
): Promise<PublicUser>;
```

PATCH /users/:id
Updates a user.

Permissions:
- requires the permission 'manage_users'

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `id` | `string` |
| `updateUserDto` | [`UpdateUserDto`](dto/update-user.dto.md#updateuserdto) |
| `req` | [`AuthenticatedRequest`](security/authenticated-request.md#authenticatedrequest) |

###### Returns

`Promise`\<`PublicUser`\>

##### updateOwn()

```ts
updateOwn(changes, req): Promise<PublicUser>;
```

PATCH /users/me
The signed-in user's own first and last name (#147 FE16, decisions K13,
K17); e-mail, username and roles stay with the administration (Q17).

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `changes` | [`UpdateOwnProfileDto`](dto/update-own-profile.dto.md#updateownprofiledto) |
| `req` | [`AuthenticatedRequest`](security/authenticated-request.md#authenticatedrequest) |

###### Returns

`Promise`\<`PublicUser`\>

##### updateSettings()

```ts
updateSettings(req, body): Promise<UserSettings>;
```

PATCH /users/me/settings
Stores the signed-in user's theme and/or language, for all their devices
(T68, M25; language #147 FE4).

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `req` | [`AuthenticatedRequest`](security/authenticated-request.md#authenticatedrequest) |
| `body` | [`UpdateUserSettingsDto`](dto/update-user-settings.dto.md#updateusersettingsdto) |

###### Returns

`Promise`\<[`UserSettings`](../domain/user-settings.md#usersettings)\>
