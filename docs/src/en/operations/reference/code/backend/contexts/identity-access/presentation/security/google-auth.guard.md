---
description: "contexts/identity-access/presentation/security/google-auth.guard in EffSync's backend code: its exports and their doc comments."
---

# contexts/identity-access/presentation/security/google-auth.guard

## Classes

### GoogleAuthGuard

Starts the Google sign-in with a fresh OAuth state (#152, decision C1).
Only for the start routes: on the callback it would replace the state.

#### Extends

- `IAuthGuard`

#### Extended by

- [`GoogleResetAuthGuard`](google-reset-auth.guard.md#googleresetauthguard)

#### Constructors

##### Constructor

```ts
new GoogleAuthGuard(...args): GoogleAuthGuard;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| ...`args` | `any`[] |

###### Returns

[`GoogleAuthGuard`](#googleauthguard)

###### Inherited from

`AuthGuard("google").constructor`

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

###### Overrides

`AuthGuard("google").getAuthenticateOptions`

***

### GoogleCallbackGuard

The Google callback's code exchange (passport), after GoogleStateGuard.

#### Extends

- `IAuthGuard`

#### Constructors

##### Constructor

```ts
new GoogleCallbackGuard(...args): GoogleCallbackGuard;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| ...`args` | `any`[] |

###### Returns

[`GoogleCallbackGuard`](#googlecallbackguard)

###### Inherited from

`AuthGuard("google").constructor`

***

### GoogleStateGuard

Checks the callback's OAuth state before the code is exchanged (#152,
decision C2), and puts the start's mode on the request. Its own guard, so
a wrong state never reaches Google, and tests that replace the code
exchange still run the check.

#### Implements

- `CanActivate`

#### Constructors

##### Constructor

```ts
new GoogleStateGuard(): GoogleStateGuard;
```

###### Returns

[`GoogleStateGuard`](#googlestateguard)

#### Methods

##### canActivate()

```ts
canActivate(context): boolean;
```

###### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `context` | `ExecutionContext` | Current execution context. Provides access to details about the current request pipeline. |

###### Returns

`boolean`

Value indicating whether or not the current request is allowed to
proceed.

###### Implementation of

`CanActivate.canActivate`

## Type Aliases

### GoogleCallbackRequest

```ts
type GoogleCallbackRequest = Request & object;
```

A callback request after GoogleStateGuard: the mode its start asked for.

#### Type Declaration

| Name | Type |
| ------ | ------ |
| `oauthMode` | [`OAuthMode`](oauth-state.md#oauthmode) |
