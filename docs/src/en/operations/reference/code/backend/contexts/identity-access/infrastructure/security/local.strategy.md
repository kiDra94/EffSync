---
description: "contexts/identity-access/infrastructure/security/local.strategy in EffSync's backend code: its exports and their doc comments."
---

# contexts/identity-access/infrastructure/security/local.strategy

## Classes

### LocalStrategy

Username-or-e-mail and password login (T116, T49), used by LocalAuthGuard
on POST /auth/login.

#### Extends

- `Strategy`\<`this`\> & `PassportStrategyMixin`\<`unknown`, `this`\>

#### Constructors

##### Constructor

```ts
new LocalStrategy(authService): LocalStrategy;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `authService` | [`AuthService`](../../application/auth.service.md#authservice) |

###### Returns

[`LocalStrategy`](#localstrategy)

###### Overrides

`PassportStrategy(Strategy).constructor`

#### Methods

##### validate()

```ts
validate(identifier, password): Promise<object & object>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `identifier` | `unknown` |
| `password` | `unknown` |

###### Returns

`Promise`\<`object` & `object`\>

###### Overrides

`PassportStrategy(Strategy).validate`
