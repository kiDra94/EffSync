---
description: "contexts/identity-access/infrastructure/security/google.strategy in EffSync's backend code: its exports and their doc comments."
---

# contexts/identity-access/infrastructure/security/google.strategy

## Classes

### GoogleStrategy

Google OAuth; the account rules are in AuthService.signInWithGoogle (M13).

#### Extends

- `Strategy`\<`this`\> & `PassportStrategyMixin`\<`unknown`, `this`\>

#### Constructors

##### Constructor

```ts
new GoogleStrategy(auth): GoogleStrategy;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `auth` | [`AuthService`](../../application/auth.service.md#authservice) |

###### Returns

[`GoogleStrategy`](#googlestrategy)

###### Overrides

`PassportStrategy(Strategy, "google").constructor`

#### Methods

##### validate()

```ts
validate(
   _accessToken, 
   _refreshToken, 
   profile, 
   done
): Promise<void>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `_accessToken` | `string` |
| `_refreshToken` | `string` |
| `profile` | `Profile` |
| `done` | `VerifyCallback` |

###### Returns

`Promise`\<`void`\>

###### Overrides

`PassportStrategy(Strategy, "google").validate`
