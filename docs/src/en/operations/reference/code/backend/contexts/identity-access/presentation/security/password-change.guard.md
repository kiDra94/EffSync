---
description: "contexts/identity-access/presentation/security/password-change.guard in EffSync's backend code: its exports and their doc comments."
---

# contexts/identity-access/presentation/security/password-change.guard

## Classes

### PasswordChangeGuard

Guards POST /auth/set-new-password (M13): only a reset token passes, from
the e-mail link or the Google reset path (review M32), checked by
PasswordResetService. A session's access token gets 401 (review M27): it
changes the password through /auth/change-password, with the current one.

#### Implements

- `CanActivate`

#### Constructors

##### Constructor

```ts
new PasswordChangeGuard(resets): PasswordChangeGuard;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `resets` | [`PasswordResetService`](../../application/password-reset.service.md#passwordresetservice) |

###### Returns

[`PasswordChangeGuard`](#passwordchangeguard)

#### Methods

##### canActivate()

```ts
canActivate(context): Promise<boolean>;
```

###### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `context` | `ExecutionContext` | Current execution context. Provides access to details about the current request pipeline. |

###### Returns

`Promise`\<`boolean`\>

Value indicating whether or not the current request is allowed to
proceed.

###### Implementation of

`CanActivate.canActivate`

## Interfaces

### PasswordChangeRequest

The user of POST /auth/set-new-password, by reset token.

#### Properties

| Property | Type |
| ------ | ------ |
| <a id="property-user"></a> `user` | `object` |
| `user.userId` | `number` |
