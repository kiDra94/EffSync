---
description: "contexts/identity-access/application/account-uniqueness in EffSync's backend code: its exports and their doc comments."
---

# contexts/identity-access/application/account-uniqueness

## Functions

### assertUnused()

```ts
function assertUnused(users, account): Promise<void>;
```

A new account's username and e-mail must be free (M29: 409 instead of the
unique-constraint 500), the e-mail case-insensitively like the login.
Registration and the admin's user creation check it; the repository turns
a race past it into a 409 too.

#### Parameters

| Parameter | Type |
| ------ | ------ |
| `users` | [`UserRepository`](ports/user.repository.md#abstract-userrepository) |
| `account` | \{ `email`: `string`; `username`: `string`; \} |
| `account.email` | `string` |
| `account.username` | `string` |

#### Returns

`Promise`\<`void`\>
