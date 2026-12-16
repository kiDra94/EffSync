---
description: "contexts/identity-access/presentation/security/local-auth.guard in EffSync's backend code: its exports and their doc comments."
---

# contexts/identity-access/presentation/security/local-auth.guard

## Classes

### LocalAuthGuard

Checks the login credentials through LocalStrategy (T116).

#### Extends

- `IAuthGuard`

#### Constructors

##### Constructor

```ts
new LocalAuthGuard(...args): LocalAuthGuard;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| ...`args` | `any`[] |

###### Returns

[`LocalAuthGuard`](#localauthguard)

###### Inherited from

`AuthGuard("local").constructor`
