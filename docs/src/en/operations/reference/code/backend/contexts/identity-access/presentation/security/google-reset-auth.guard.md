---
description: "contexts/identity-access/presentation/security/google-reset-auth.guard in EffSync's backend code: its exports and their doc comments."
---

# contexts/identity-access/presentation/security/google-reset-auth.guard

## Classes

### GoogleResetAuthGuard

Starts the Google sign-in for a new password (review M32); the mode travels in the state cookie (#152).

#### Extends

- [`GoogleAuthGuard`](google-auth.guard.md#googleauthguard)

#### Constructors

##### Constructor

```ts
new GoogleResetAuthGuard(...args): GoogleResetAuthGuard;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| ...`args` | `any`[] |

###### Returns

[`GoogleResetAuthGuard`](#googleresetauthguard)

###### Inherited from

[`GoogleAuthGuard`](google-auth.guard.md#googleauthguard).[`constructor`](google-auth.guard.md#constructor)

#### Methods

##### getAuthenticateOptions()

```ts
getAuthenticateOptions(context): object;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `context` | `ExecutionContext` |

###### Returns

`object`

| Name | Type |
| ------ | ------ |
| `state` | `string` |

###### Inherited from

[`GoogleAuthGuard`](google-auth.guard.md#googleauthguard).[`getAuthenticateOptions`](google-auth.guard.md#getauthenticateoptions)
