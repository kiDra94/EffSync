---
description: "contexts/identity-access/identity-access.module in EffSync's backend code: its exports and their doc comments."
---

# contexts/identity-access/identity-access.module

## Classes

### IdentityAccessModule

identity-access (GOALS.md M11): authentication, users, roles and
permissions. Global, because every context's controllers use its guards
(re-exported through shared/presentation/security) and PermissionsService.

#### Implements

- `NestModule`

#### Constructors

##### Constructor

```ts
new IdentityAccessModule(): IdentityAccessModule;
```

###### Returns

[`IdentityAccessModule`](#identityaccessmodule)

#### Methods

##### configure()

```ts
configure(consumer): void;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `consumer` | `MiddlewareConsumer` |

###### Returns

`void`

###### Implementation of

`NestModule.configure`
