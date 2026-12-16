---
description: "contexts/identity-access/application/users.service in EffSync's backend code: its exports and their doc comments."
---

# contexts/identity-access/application/users.service

## Classes

### UsersService

The user accounts: create, read, change and delete them, and the roles and
permissions given to a single user.

#### Constructors

##### Constructor

```ts
new UsersService(
   users, 
   unitOfWork, 
   accountDeletion, 
   realtime
): UsersService;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `users` | [`UserRepository`](ports/user.repository.md#abstract-userrepository) |
| `unitOfWork` | [`UnitOfWork`](../../../shared/application/unit-of-work.md#abstract-unitofwork) |
| `accountDeletion` | [`AccountDeletionRegistry`](account-deletion.md#accountdeletionregistry) |
| `realtime` | [`RealtimeSessions`](../../../shared/application/realtime.md#abstract-realtimesessions) |

###### Returns

[`UsersService`](#usersservice)

#### Methods

##### addPermissionToUser()

```ts
addPermissionToUser(
   userId, 
   permissionId, 
   validFrom, 
   validTo, 
   actingUserId
): Promise<object & object>;
```

Adds a new permission for a user (with optional validity period).

###### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `userId` | `number` | the user ID |
| `permissionId` | `number` | the permission ID |
| `validFrom` | `Date` \| `null` | valid from (optional, null = immediately) |
| `validTo` | `Date` \| `null` | valid until (optional, null = unlimited) |
| `actingUserId` | `number` | - |

###### Returns

`Promise`\<`object` & `object`\>

##### addRoleToUser()

```ts
addRoleToUser(
   userId, 
   roleId, 
   actingUserId
): Promise<object & object>;
```

Assigns a role to a user. Its permissions count through the role, for as
long as the user has it (decision I3: no copies into the user's own
grants, so a change to the role reaches the user at once).

###### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `userId` | `number` | the user ID |
| `roleId` | `number` | the role ID |
| `actingUserId` | `number` | - |

###### Returns

`Promise`\<`object` & `object`\>

##### create()

```ts
create(createUserDto): Promise<PublicUser>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `createUserDto` | [`CreateUserInput`](user-inputs.md#createuserinput) |

###### Returns

`Promise`\<`PublicUser`\>

##### findAll()

```ts
findAll(): Promise<object[]>;
```

The admin's account list; `two_factor_enabled` tells the account card
whether to offer the 2FA reset (#179, finding 2).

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

##### findByEmail()

```ts
findByEmail(email): Promise<
  | {
}
| null>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `email` | `string` |

###### Returns

`Promise`\<
  \| \{
\}
  \| `null`\>

##### findByUsername()

```ts
findByUsername(username): Promise<
  | {
}
| null>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `username` | `string` |

###### Returns

`Promise`\<
  \| \{
\}
  \| `null`\>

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

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `id` | `number` |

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

##### getUserPermissions()

```ts
getUserPermissions(userId): Promise<object[]>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `userId` | `number` |

###### Returns

`Promise`\<`object`[]\>

##### getUserPermissionsAndRoles()

```ts
getUserPermissionsAndRoles(userId): Promise<{
  directPermissions: object[];
  rolePermissions: RolePermissionSummary[];
  roles: object[];
  userId: number;
}>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `userId` | `number` |

###### Returns

`Promise`\<\{
  `directPermissions`: `object`[];
  `rolePermissions`: [`RolePermissionSummary`](#rolepermissionsummary)[];
  `roles`: `object`[];
  `userId`: `number`;
\}\>

##### getUserRoles()

```ts
getUserRoles(userId): Promise<object[]>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `userId` | `number` |

###### Returns

`Promise`\<`object`[]\>

##### remove()

```ts
remove(id, actingUserId): Promise<PublicUser>;
```

Deletes an account by anonymizing it (T10, decision H1): its chats and
task work stay under the ghost user, the personal record is deleted.
Lock, checks and deletion run in one unit of work.

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `id` | `number` |
| `actingUserId` | `number` |

###### Returns

`Promise`\<`PublicUser`\>

##### removePermissionFromUser()

```ts
removePermissionFromUser(
   userId, 
   permissionId, 
   actingUserId
): Promise<{
}>;
```

Removes a permission from a user.

###### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `userId` | `number` | the user ID |
| `permissionId` | `number` | the permission ID |
| `actingUserId` | `number` | - |

###### Returns

`Promise`\<\{
\}\>

##### removeRoleFromUser()

```ts
removeRoleFromUser(
   userId, 
   roleId, 
   actingUserId
): Promise<object & object>;
```

Removes a role from a user.

Safety:
- at least 1 Superuser/Admin must remain
- if this is the last one, the role can't be removed

###### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `userId` | `number` | the user ID |
| `roleId` | `number` | the role ID |
| `actingUserId` | `number` | - |

###### Returns

`Promise`\<`object` & `object`\>

##### update()

```ts
update(
   id, 
   updateUserDto, 
   actingUserId
): Promise<PublicUser>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `id` | `number` |
| `updateUserDto` | [`UpdateUserInput`](user-inputs.md#updateuserinput) |
| `actingUserId` | `number` |

###### Returns

`Promise`\<`PublicUser`\>

##### updateOwn()

```ts
updateOwn(userId, changes): Promise<PublicUser>;
```

#147 FE16 (decisions K13, K17): the signed-in user changes their own
first and last name; the e-mail stays with the administration.

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `userId` | `number` |
| `changes` | \{ `firstname?`: `string`; `lastname?`: `string`; \} |
| `changes.firstname?` | `string` |
| `changes.lastname?` | `string` |

###### Returns

`Promise`\<`PublicUser`\>

## Interfaces

### RolePermissionSummary

named in UsersController return types (declaration output)

#### Properties

| Property | Type |
| ------ | ------ |
| <a id="property-description"></a> `description` | `string` \| `null` |
| <a id="property-flags"></a> `flags` | `number` |
| <a id="property-name"></a> `name` | `string` |
