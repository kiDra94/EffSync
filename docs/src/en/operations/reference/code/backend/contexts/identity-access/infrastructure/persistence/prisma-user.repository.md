---
description: "contexts/identity-access/infrastructure/persistence/prisma-user.repository in EffSync's backend code: its exports and their doc comments."
---

# contexts/identity-access/infrastructure/persistence/prisma-user.repository

## Classes

### PrismaUserRepository

UserRepository on Prisma; the queries are the ones UsersService/AuthService made before M11.

#### Extends

- [`UserRepository`](../../application/ports/user.repository.md#abstract-userrepository)

#### Constructors

##### Constructor

```ts
new PrismaUserRepository(prisma, unitOfWork?): PrismaUserRepository;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `prisma` | [`PrismaService`](../../../../shared/infrastructure/prisma/prisma.service.md#prismaservice) |
| `unitOfWork?` | [`PrismaUnitOfWork`](../../../../shared/infrastructure/prisma/prisma-unit-of-work.md#prismaunitofwork) |

###### Returns

[`PrismaUserRepository`](#prismauserrepository)

###### Overrides

[`UserRepository`](../../application/ports/user.repository.md#abstract-userrepository).[`constructor`](../../application/ports/user.repository.md#constructor)

#### Methods

##### anonymizeAndDelete()

```ts
anonymizeAndDelete(userId): Promise<
  | {
}
  | {
}>;
```

Account deletion (T10, decision H1): shared content moves to the ghost
user, personal rows are deleted, then the user row. Run inside a unit of
work, after lockForDeletion.

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `userId` | `number` |

###### Returns

`Promise`\<
  \| \{
\}
  \| \{
\}\>

###### Overrides

[`UserRepository`](../../application/ports/user.repository.md#abstract-userrepository).[`anonymizeAndDelete`](../../application/ports/user.repository.md#anonymizeanddelete)

##### assignRole()

```ts
assignRole(userId, roleId): 
  | Prisma__user_rolesClient<{
}, never, DefaultArgs, PrismaOptions>
  | Prisma__user_rolesClient<{
}, never, DefaultArgs, PrismaClientOptions>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `userId` | `number` |
| `roleId` | `number` |

###### Returns

  \| `Prisma__user_rolesClient`\<\{
\}, `never`, `DefaultArgs`, `PrismaOptions`\>
  \| `Prisma__user_rolesClient`\<\{
\}, `never`, `DefaultArgs`, `PrismaClientOptions`\>

###### Overrides

[`UserRepository`](../../application/ports/user.repository.md#abstract-userrepository).[`assignRole`](../../application/ports/user.repository.md#assignrole)

##### assignRoleWithDetails()

```ts
assignRoleWithDetails(userId, roleId): Prisma__user_rolesClient<object & object, never, DefaultArgs, PrismaOptions>;
```

Assigns the role and returns the assignment with the role and its
permissions, for the answer; it copies nothing (decision I3).

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `userId` | `number` |
| `roleId` | `number` |

###### Returns

`Prisma__user_rolesClient`\<`object` & `object`, `never`, `DefaultArgs`, `PrismaOptions`\>

###### Overrides

[`UserRepository`](../../application/ports/user.repository.md#abstract-userrepository).[`assignRoleWithDetails`](../../application/ports/user.repository.md#assignrolewithdetails)

##### confirmEmail()

```ts
confirmEmail(userId): Promise<void>;
```

#174 SR10: the address is confirmed now; joins an open unit of work.

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `userId` | `number` |

###### Returns

`Promise`\<`void`\>

###### Overrides

[`UserRepository`](../../application/ports/user.repository.md#abstract-userrepository).[`confirmEmail`](../../application/ports/user.repository.md#confirmemail)

##### countUsersWithRole()

```ts
countUsersWithRole(roleId): PrismaPromise<number>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `roleId` | `number` |

###### Returns

`PrismaPromise`\<`number`\>

###### Overrides

[`UserRepository`](../../application/ports/user.repository.md#abstract-userrepository).[`countUsersWithRole`](../../application/ports/user.repository.md#countuserswithrole)

##### create()

```ts
create(data): Promise<{
}>;
```

Throws a 409 if the username or e-mail is taken (unique index).

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `data` | [`NewUser`](../../application/ports/user.repository.md#newuser) |

###### Returns

`Promise`\<\{
\}\>

###### Overrides

[`UserRepository`](../../application/ports/user.repository.md#abstract-userrepository).[`create`](../../application/ports/user.repository.md#create)

##### findAllForChat()

```ts
findAllForChat(): PrismaPromise<object[]>;
```

###### Returns

`PrismaPromise`\<`object`[]\>

###### Overrides

[`UserRepository`](../../application/ports/user.repository.md#abstract-userrepository).[`findAllForChat`](../../application/ports/user.repository.md#findallforchat)

##### findAllWithAccess()

```ts
findAllWithAccess(): PrismaPromise<object[]>;
```

###### Returns

`PrismaPromise`\<`object`[]\>

###### Overrides

[`UserRepository`](../../application/ports/user.repository.md#abstract-userrepository).[`findAllWithAccess`](../../application/ports/user.repository.md#findallwithaccess)

##### findByEmail()

```ts
findByEmail(email): Prisma__usersClient<
  | {
}
| null, null, DefaultArgs, PrismaOptions>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `email` | `string` |

###### Returns

`Prisma__usersClient`\<
  \| \{
\}
  \| `null`, `null`, `DefaultArgs`, `PrismaOptions`\>

###### Overrides

[`UserRepository`](../../application/ports/user.repository.md#abstract-userrepository).[`findByEmail`](../../application/ports/user.repository.md#findbyemail)

##### findByEmailWithRoles()

```ts
findByEmailWithRoles(email): Prisma__usersClient<object & object | null, null, DefaultArgs, PrismaOptions>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `email` | `string` |

###### Returns

`Prisma__usersClient`\<`object` & `object` \| `null`, `null`, `DefaultArgs`, `PrismaOptions`\>

###### Overrides

[`UserRepository`](../../application/ports/user.repository.md#abstract-userrepository).[`findByEmailWithRoles`](../../application/ports/user.repository.md#findbyemailwithroles)

##### findByGoogleIdWithRoles()

```ts
findByGoogleIdWithRoles(googleId): Prisma__usersClient<object & object | null, null, DefaultArgs, PrismaOptions>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `googleId` | `string` |

###### Returns

`Prisma__usersClient`\<`object` & `object` \| `null`, `null`, `DefaultArgs`, `PrismaOptions`\>

###### Overrides

[`UserRepository`](../../application/ports/user.repository.md#abstract-userrepository).[`findByGoogleIdWithRoles`](../../application/ports/user.repository.md#findbygoogleidwithroles)

##### findById()

```ts
findById(userId): Prisma__usersClient<
  | {
}
| null, null, DefaultArgs, PrismaOptions>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `userId` | `number` |

###### Returns

`Prisma__usersClient`\<
  \| \{
\}
  \| `null`, `null`, `DefaultArgs`, `PrismaOptions`\>

###### Overrides

[`UserRepository`](../../application/ports/user.repository.md#abstract-userrepository).[`findById`](../../application/ports/user.repository.md#findbyid)

##### findByIdWithRoles()

```ts
findByIdWithRoles(userId): Prisma__usersClient<object & object | null, null, DefaultArgs, PrismaOptions>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `userId` | `number` |

###### Returns

`Prisma__usersClient`\<`object` & `object` \| `null`, `null`, `DefaultArgs`, `PrismaOptions`\>

###### Overrides

[`UserRepository`](../../application/ports/user.repository.md#abstract-userrepository).[`findByIdWithRoles`](../../application/ports/user.repository.md#findbyidwithroles)

##### findByUsername()

```ts
findByUsername(username): Prisma__usersClient<
  | {
}
| null, null, DefaultArgs, PrismaOptions>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `username` | `string` |

###### Returns

`Prisma__usersClient`\<
  \| \{
\}
  \| `null`, `null`, `DefaultArgs`, `PrismaOptions`\>

###### Overrides

[`UserRepository`](../../application/ports/user.repository.md#abstract-userrepository).[`findByUsername`](../../application/ports/user.repository.md#findbyusername)

##### findByUsernameWithRoles()

```ts
findByUsernameWithRoles(username): Prisma__usersClient<object & object | null, null, DefaultArgs, PrismaOptions>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `username` | `string` |

###### Returns

`Prisma__usersClient`\<`object` & `object` \| `null`, `null`, `DefaultArgs`, `PrismaOptions`\>

###### Overrides

[`UserRepository`](../../application/ports/user.repository.md#abstract-userrepository).[`findByUsernameWithRoles`](../../application/ports/user.repository.md#findbyusernamewithroles)

##### findPermissionById()

```ts
findPermissionById(permissionId): Prisma__permissionsClient<
  | {
}
| null, null, DefaultArgs, PrismaOptions>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `permissionId` | `number` |

###### Returns

`Prisma__permissionsClient`\<
  \| \{
\}
  \| `null`, `null`, `DefaultArgs`, `PrismaOptions`\>

###### Overrides

[`UserRepository`](../../application/ports/user.repository.md#abstract-userrepository).[`findPermissionById`](../../application/ports/user.repository.md#findpermissionbyid)

##### findPermissionsOfUser()

```ts
findPermissionsOfUser(userId): PrismaPromise<(object & object)[]>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `userId` | `number` |

###### Returns

`PrismaPromise`\<(`object` & `object`)[]\>

###### Overrides

[`UserRepository`](../../application/ports/user.repository.md#abstract-userrepository).[`findPermissionsOfUser`](../../application/ports/user.repository.md#findpermissionsofuser)

##### findRoleById()

```ts
findRoleById(roleId): Prisma__rolesClient<
  | {
}
| null, null, DefaultArgs, PrismaOptions>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `roleId` | `number` |

###### Returns

`Prisma__rolesClient`\<
  \| \{
\}
  \| `null`, `null`, `DefaultArgs`, `PrismaOptions`\>

###### Overrides

[`UserRepository`](../../application/ports/user.repository.md#abstract-userrepository).[`findRoleById`](../../application/ports/user.repository.md#findrolebyid)

##### findRoleByName()

```ts
findRoleByName(name): Prisma__rolesClient<
  | {
}
| null, null, DefaultArgs, PrismaOptions>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `name` | `string` |

###### Returns

`Prisma__rolesClient`\<
  \| \{
\}
  \| `null`, `null`, `DefaultArgs`, `PrismaOptions`\>

###### Overrides

[`UserRepository`](../../application/ports/user.repository.md#abstract-userrepository).[`findRoleByName`](../../application/ports/user.repository.md#findrolebyname)

##### findRolesWithPermissions()

```ts
findRolesWithPermissions(userId): 
  | PrismaPromise<(object & object)[]>
| PrismaPromise<(object & object)[]>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `userId` | `number` |

###### Returns

  \| `PrismaPromise`\<(`object` & `object`)[]\>
  \| `PrismaPromise`\<(`object` & `object`)[]\>

###### Overrides

[`UserRepository`](../../application/ports/user.repository.md#abstract-userrepository).[`findRolesWithPermissions`](../../application/ports/user.repository.md#findroleswithpermissions)

##### findSessionUser()

```ts
findSessionUser(userId): Promise<SessionUser>;
```

What every authenticated request needs: the user's name, e-mail and
first role (lowest role id), in one query (M37: it took three).

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `userId` | `number` |

###### Returns

`Promise`\<[`SessionUser`](../../application/ports/user.repository.md#sessionuser)\>

###### Overrides

[`UserRepository`](../../application/ports/user.repository.md#abstract-userrepository).[`findSessionUser`](../../application/ports/user.repository.md#findsessionuser)

##### findSummary()

```ts
findSummary(userId): Prisma__usersClient<
  | {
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
}
| null, null, DefaultArgs, PrismaOptions>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `userId` | `number` |

###### Returns

`Prisma__usersClient`\<
  \| \{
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
\}
  \| `null`, `null`, `DefaultArgs`, `PrismaOptions`\>

###### Overrides

[`UserRepository`](../../application/ports/user.repository.md#abstract-userrepository).[`findSummary`](../../application/ports/user.repository.md#findsummary)

##### findUserPermission()

```ts
findUserPermission(userId, permissionId): Prisma__user_permissionsClient<
  | {
}
| null, null, DefaultArgs, PrismaOptions>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `userId` | `number` |
| `permissionId` | `number` |

###### Returns

`Prisma__user_permissionsClient`\<
  \| \{
\}
  \| `null`, `null`, `DefaultArgs`, `PrismaOptions`\>

###### Overrides

[`UserRepository`](../../application/ports/user.repository.md#abstract-userrepository).[`findUserPermission`](../../application/ports/user.repository.md#finduserpermission)

##### findUserRole()

```ts
findUserRole(userId, roleId): Prisma__user_rolesClient<
  | {
}
| null, null, DefaultArgs, PrismaOptions>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `userId` | `number` |
| `roleId` | `number` |

###### Returns

`Prisma__user_rolesClient`\<
  \| \{
\}
  \| `null`, `null`, `DefaultArgs`, `PrismaOptions`\>

###### Overrides

[`UserRepository`](../../application/ports/user.repository.md#abstract-userrepository).[`findUserRole`](../../application/ports/user.repository.md#finduserrole)

##### grantPermission()

```ts
grantPermission(
   userId, 
   permissionId, 
   validFrom, 
   validTo
): Prisma__user_permissionsClient<object & object, never, DefaultArgs, PrismaOptions>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `userId` | `number` |
| `permissionId` | `number` |
| `validFrom` | `Date` \| `null` |
| `validTo` | `Date` \| `null` |

###### Returns

`Prisma__user_permissionsClient`\<`object` & `object`, `never`, `DefaultArgs`, `PrismaOptions`\>

###### Overrides

[`UserRepository`](../../application/ports/user.repository.md#abstract-userrepository).[`grantPermission`](../../application/ports/user.repository.md#grantpermission)

##### isTaken()

```ts
isTaken(username, email): Promise<boolean>;
```

Whether an account uses the username or the e-mail (case-insensitive,
like the login); one query (M29).

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `username` | `string` |
| `email` | `string` |

###### Returns

`Promise`\<`boolean`\>

###### Overrides

[`UserRepository`](../../application/ports/user.repository.md#abstract-userrepository).[`isTaken`](../../application/ports/user.repository.md#istaken)

##### linkGoogleAccount()

```ts
linkGoogleAccount(userId, googleId): Promise<void>;
```

Links the Google id and clears the password (#174 SR7): whoever
registered with the address before can't sign in with theirs. Google
proved the address, so it counts as confirmed (SR10). Joins an open
unit of work.

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `userId` | `number` |
| `googleId` | `string` |

###### Returns

`Promise`\<`void`\>

###### Overrides

[`UserRepository`](../../application/ports/user.repository.md#abstract-userrepository).[`linkGoogleAccount`](../../application/ports/user.repository.md#linkgoogleaccount)

##### lockForDeletion()

```ts
lockForDeletion(userId): Promise<
  | {
}
  | {
}
| null>;
```

Locks the user's row until the unit of work ends and
returns the user; null if there is none. Run inside a unit of work.

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `userId` | `number` |

###### Returns

`Promise`\<
  \| \{
\}
  \| \{
\}
  \| `null`\>

###### Overrides

[`UserRepository`](../../application/ports/user.repository.md#abstract-userrepository).[`lockForDeletion`](../../application/ports/user.repository.md#lockfordeletion)

##### removeRole()

```ts
removeRole(userId, roleId): Prisma__user_rolesClient<object & object, never, DefaultArgs, PrismaOptions>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `userId` | `number` |
| `roleId` | `number` |

###### Returns

`Prisma__user_rolesClient`\<`object` & `object`, `never`, `DefaultArgs`, `PrismaOptions`\>

###### Overrides

[`UserRepository`](../../application/ports/user.repository.md#abstract-userrepository).[`removeRole`](../../application/ports/user.repository.md#removerole)

##### revokePermission()

```ts
revokePermission(userId, permissionId): Prisma__user_permissionsClient<{
}, never, DefaultArgs, PrismaOptions>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `userId` | `number` |
| `permissionId` | `number` |

###### Returns

`Prisma__user_permissionsClient`\<\{
\}, `never`, `DefaultArgs`, `PrismaOptions`\>

###### Overrides

[`UserRepository`](../../application/ports/user.repository.md#abstract-userrepository).[`revokePermission`](../../application/ports/user.repository.md#revokepermission)

##### update()

```ts
update(userId, changes): Promise<{
}>;
```

Throws a 409 if the new username or e-mail is taken (unique index).

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `userId` | `number` |
| `changes` | [`UserChanges`](../../application/ports/user.repository.md#userchanges) |

###### Returns

`Promise`\<\{
\}\>

###### Overrides

[`UserRepository`](../../application/ports/user.repository.md#abstract-userrepository).[`update`](../../application/ports/user.repository.md#update)

##### updatePasswordHash()

```ts
updatePasswordHash(userId, passwordHash): 
  | Prisma__usersClient<{
}, never, DefaultArgs, PrismaOptions>
  | Prisma__usersClient<{
}, never, DefaultArgs, PrismaClientOptions>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `userId` | `number` |
| `passwordHash` | `string` |

###### Returns

  \| `Prisma__usersClient`\<\{
\}, `never`, `DefaultArgs`, `PrismaOptions`\>
  \| `Prisma__usersClient`\<\{
\}, `never`, `DefaultArgs`, `PrismaClientOptions`\>

###### Overrides

[`UserRepository`](../../application/ports/user.repository.md#abstract-userrepository).[`updatePasswordHash`](../../application/ports/user.repository.md#updatepasswordhash)
