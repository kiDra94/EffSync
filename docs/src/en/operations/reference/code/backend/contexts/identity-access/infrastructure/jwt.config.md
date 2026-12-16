---
description: "contexts/identity-access/infrastructure/jwt.config in EffSync's backend code: its exports and their doc comments."
---

# contexts/identity-access/infrastructure/jwt.config

## Functions

### jwtModuleOptions()

```ts
function jwtModuleOptions(config): JwtModuleOptions;
```

The JWT module's secret and the access token's lifetime (JWT_EXPIRATION, 15
minutes by default).

#### Parameters

| Parameter | Type |
| ------ | ------ |
| `config` | `ConfigService` |

#### Returns

`JwtModuleOptions`

***

### jwtSecret()

```ts
function jwtSecret(config): string;
```

The one place that reads JWT_SECRET (M9); validated at startup (env.validation.ts).

#### Parameters

| Parameter | Type |
| ------ | ------ |
| `config` | `ConfigService` |

#### Returns

`string`
