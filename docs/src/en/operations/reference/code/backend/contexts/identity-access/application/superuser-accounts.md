---
description: "contexts/identity-access/application/superuser-accounts in EffSync's backend code: its exports and their doc comments."
---

# contexts/identity-access/application/superuser-accounts

## Functions

### assertMayManageAccount()

```ts
function assertMayManageAccount(
   users, 
   userId, 
   actingUserId
): Promise<void>;
```

Review M35: only a Superuser changes a Superuser's account; otherwise an
Admin could take it over (new e-mail, password reset). #174 SR9 (L1): the
same for the 2FA reset, the direct permissions and the roles.

#### Parameters

| Parameter | Type |
| ------ | ------ |
| `users` | [`UserRepository`](ports/user.repository.md#abstract-userrepository) |
| `userId` | `number` |
| `actingUserId` | `number` |

#### Returns

`Promise`\<`void`\>

***

### isSuperuser()

```ts
function isSuperuser(users, userId): Promise<boolean>;
```

Whether the user has the Superuser role.

#### Parameters

| Parameter | Type |
| ------ | ------ |
| `users` | [`UserRepository`](ports/user.repository.md#abstract-userrepository) |
| `userId` | `number` |

#### Returns

`Promise`\<`boolean`\>
