---
description: "contexts/identity-access/application/ports/user.repository in EffSync's backend code: its exports and their doc comments."
---

# contexts/identity-access/application/ports/user.repository

## Classes

### `abstract` UserRepository

Users, their roles and their direct permissions (port; Prisma in infrastructure).

#### Extended by

- [`PrismaUserRepository`](../../infrastructure/persistence/prisma-user.repository.md#prismauserrepository)

#### Constructors

##### Constructor

```ts
new UserRepository(): UserRepository;
```

###### Returns

[`UserRepository`](#abstract-userrepository)

#### Methods

##### anonymizeAndDelete()

```ts
abstract anonymizeAndDelete(userId): Promise<{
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

`Promise`\<\{
\}\>

##### assignRole()

```ts
abstract assignRole(userId, roleId): Promise<{
}>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `userId` | `number` |
| `roleId` | `number` |

###### Returns

`Promise`\<\{
\}\>

##### assignRoleWithDetails()

```ts
abstract assignRoleWithDetails(userId, roleId): Promise<object & object>;
```

Assigns the role and returns the assignment with the role and its
permissions, for the answer; it copies nothing (decision I3).

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `userId` | `number` |
| `roleId` | `number` |

###### Returns

`Promise`\<`object` & `object`\>

##### confirmEmail()

```ts
abstract confirmEmail(userId): Promise<void>;
```

#174 SR10: the address is confirmed now; joins an open unit of work.

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `userId` | `number` |

###### Returns

`Promise`\<`void`\>

##### countUsersWithRole()

```ts
abstract countUsersWithRole(roleId): Promise<number>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `roleId` | `number` |

###### Returns

`Promise`\<`number`\>

##### create()

```ts
abstract create(data): Promise<{
}>;
```

Throws a 409 if the username or e-mail is taken (unique index).

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `data` | [`NewUser`](#newuser) |

###### Returns

`Promise`\<\{
\}\>

##### findAllForChat()

```ts
abstract findAllForChat(): Promise<object[]>;
```

###### Returns

`Promise`\<`object`[]\>

##### findAllWithAccess()

```ts
abstract findAllWithAccess(): Promise<object[]>;
```

###### Returns

`Promise`\<`object`[]\>

##### findByEmail()

```ts
abstract findByEmail(email): Promise<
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

##### findByEmailWithRoles()

```ts
abstract findByEmailWithRoles(email): Promise<object & object | null>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `email` | `string` |

###### Returns

`Promise`\<`object` & `object` \| `null`\>

##### findByGoogleIdWithRoles()

```ts
abstract findByGoogleIdWithRoles(googleId): Promise<object & object | null>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `googleId` | `string` |

###### Returns

`Promise`\<`object` & `object` \| `null`\>

##### findById()

```ts
abstract findById(userId): Promise<
  | {
}
| null>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `userId` | `number` |

###### Returns

`Promise`\<
  \| \{
\}
  \| `null`\>

##### findByIdWithRoles()

```ts
abstract findByIdWithRoles(userId): Promise<object & object | null>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `userId` | `number` |

###### Returns

`Promise`\<`object` & `object` \| `null`\>

##### findByUsername()

```ts
abstract findByUsername(username): Promise<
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

##### findByUsernameWithRoles()

```ts
abstract findByUsernameWithRoles(username): Promise<object & object | null>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `username` | `string` |

###### Returns

`Promise`\<`object` & `object` \| `null`\>

##### findPermissionById()

```ts
abstract findPermissionById(permissionId): Promise<
  | {
}
| null>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `permissionId` | `number` |

###### Returns

`Promise`\<
  \| \{
\}
  \| `null`\>

##### findPermissionsOfUser()

```ts
abstract findPermissionsOfUser(userId): Promise<(object & object)[]>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `userId` | `number` |

###### Returns

`Promise`\<(`object` & `object`)[]\>

##### findRoleById()

```ts
abstract findRoleById(roleId): Promise<
  | {
}
| null>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `roleId` | `number` |

###### Returns

`Promise`\<
  \| \{
\}
  \| `null`\>

##### findRoleByName()

```ts
abstract findRoleByName(name): Promise<
  | {
}
| null>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `name` | `string` |

###### Returns

`Promise`\<
  \| \{
\}
  \| `null`\>

##### findRolesWithPermissions()

```ts
abstract findRolesWithPermissions(userId): Promise<(object & object)[]>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `userId` | `number` |

###### Returns

`Promise`\<(`object` & `object`)[]\>

##### findSessionUser()

```ts
abstract findSessionUser(userId): Promise<SessionUser | null>;
```

What every authenticated request needs: the user's name, e-mail and
first role (lowest role id), in one query (M37: it took three).

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `userId` | `number` |

###### Returns

`Promise`\<[`SessionUser`](#sessionuser) \| `null`\>

##### findSummary()

```ts
abstract findSummary(userId): Promise<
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
| null>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `userId` | `number` |

###### Returns

`Promise`\<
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
  \| `null`\>

##### findUserPermission()

```ts
abstract findUserPermission(userId, permissionId): Promise<
  | {
}
| null>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `userId` | `number` |
| `permissionId` | `number` |

###### Returns

`Promise`\<
  \| \{
\}
  \| `null`\>

##### findUserRole()

```ts
abstract findUserRole(userId, roleId): Promise<
  | {
}
| null>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `userId` | `number` |
| `roleId` | `number` |

###### Returns

`Promise`\<
  \| \{
\}
  \| `null`\>

##### grantPermission()

```ts
abstract grantPermission(
   userId, 
   permissionId, 
   validFrom, 
   validTo
): Promise<object & object>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `userId` | `number` |
| `permissionId` | `number` |
| `validFrom` | `Date` \| `null` |
| `validTo` | `Date` \| `null` |

###### Returns

`Promise`\<`object` & `object`\>

##### isTaken()

```ts
abstract isTaken(username, email): Promise<boolean>;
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

##### linkGoogleAccount()

```ts
abstract linkGoogleAccount(userId, googleId): Promise<void>;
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

##### lockForDeletion()

```ts
abstract lockForDeletion(userId): Promise<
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
  \| `null`\>

##### removeRole()

```ts
abstract removeRole(userId, roleId): Promise<object & object>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `userId` | `number` |
| `roleId` | `number` |

###### Returns

`Promise`\<`object` & `object`\>

##### revokePermission()

```ts
abstract revokePermission(userId, permissionId): Promise<{
}>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `userId` | `number` |
| `permissionId` | `number` |

###### Returns

`Promise`\<\{
\}\>

##### update()

```ts
abstract update(userId, changes): Promise<{
}>;
```

Throws a 409 if the new username or e-mail is taken (unique index).

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `userId` | `number` |
| `changes` | [`UserChanges`](#userchanges) |

###### Returns

`Promise`\<\{
\}\>

##### updatePasswordHash()

```ts
abstract updatePasswordHash(userId, passwordHash): Promise<{
}>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `userId` | `number` |
| `passwordHash` | `string` |

###### Returns

`Promise`\<\{
\}\>

## Interfaces

### NewUser

A new account's fields.

#### Properties

| Property | Type | Description |
| ------ | ------ | ------ |
| <a id="property-email"></a> `email` | `string` | - |
| <a id="property-email-verified-at"></a> `email_verified_at?` | `Date` \| `null` | #174 SR10: null only from the registration, else confirmed now |
| <a id="property-firstname"></a> `firstname` | `string` | - |
| <a id="property-google-id"></a> `google_id?` | `string` | - |
| <a id="property-lastname"></a> `lastname` | `string` | - |
| <a id="property-password-hash"></a> `password_hash` | `string` \| `null` | null for an account that signs in only with Google |
| <a id="property-username"></a> `username` | `string` | - |

***

### SessionUser

The user as JwtStrategy reads them on every request (M37).

#### Properties

| Property | Type |
| ------ | ------ |
| <a id="property-email-1"></a> `email` | `string` |
| <a id="property-firstname-1"></a> `firstname` | `string` |
| <a id="property-lastname-1"></a> `lastname` | `string` |
| <a id="property-role"></a> `role` | `string` \| `null` |

## Type Aliases

### UserChanges

```ts
type UserChanges = Partial<Omit<NewUser, "password_hash" | "google_id" | "email_verified_at">>;
```

What PATCH /api/users/\{id\} and /me change: names, e-mail and username, never
the password or the Google id.
