---
description: "contexts/identity-access/presentation/security/jwt-auth.guard in EffSync's backend code: its exports and their doc comments."
---

# contexts/identity-access/presentation/security/jwt-auth.guard

## Classes

### JwtAuthGuard

Lets a request through only with a valid bearer token; JwtStrategy checks it.

#### Extends

- `IAuthGuard`

#### Constructors

##### Constructor

```ts
new JwtAuthGuard(...args): JwtAuthGuard;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| ...`args` | `any`[] |

###### Returns

[`JwtAuthGuard`](#jwtauthguard)

###### Inherited from

`AuthGuard("jwt").constructor`
