---
description: "contexts/identity-access/infrastructure/security/jwt.strategy in EffSync's backend code: its exports and their doc comments."
---

# contexts/identity-access/infrastructure/security/jwt.strategy

## Classes

### JwtStrategy

Checks the bearer token on every request and loads the user's role and
permissions from the database, so a change takes effect at once.

#### Extends

- `Strategy`\<`this`\> & `PassportStrategyMixin`\<`unknown`, `this`\>

#### Constructors

##### Constructor

```ts
new JwtStrategy(users, config): JwtStrategy;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `users` | [`UserRepository`](../../application/ports/user.repository.md#abstract-userrepository) |
| `config` | `ConfigService` |

###### Returns

[`JwtStrategy`](#jwtstrategy)

###### Overrides

`PassportStrategy(Strategy).constructor`

#### Methods

##### validate()

```ts
validate(payload): Promise<AuthenticatedUser>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `payload` | [`JwtPayload`](../../application/auth.service.md#jwtpayload) |

###### Returns

`Promise`\<[`AuthenticatedUser`](../../application/authenticated-user.md#authenticateduser)\>

###### Overrides

`PassportStrategy(Strategy).validate`
