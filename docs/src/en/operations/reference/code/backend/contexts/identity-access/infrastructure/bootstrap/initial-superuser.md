---
description: "contexts/identity-access/infrastructure/bootstrap/initial-superuser in EffSync's backend code: its exports and their doc comments."
---

# contexts/identity-access/infrastructure/bootstrap/initial-superuser

## Interfaces

### InitialSuperuser

The first Superuser of a production database (#173, DOCKER_GOALS.md D4).

#### Properties

| Property | Type |
| ------ | ------ |
| <a id="property-email"></a> `email` | `string` |
| <a id="property-firstname"></a> `firstname` | `string` |
| <a id="property-lastname"></a> `lastname` | `string` |
| <a id="property-password"></a> `password` | `string` |
| <a id="property-username"></a> `username` | `string` |

## Functions

### readInitialSuperuser()

```ts
function readInitialSuperuser(env): InitialSuperuser | null;
```

Reads INITIAL_SUPERUSER_* from the environment: null when none is set, the
account when all three are; anything in between, or a value the app itself
would refuse (CreateUserDto: username and password 7–32 characters), throws,
so a typo stops the start instead of leaving the system without an admin.

#### Parameters

| Parameter | Type |
| ------ | ------ |
| `env` | `Record`\<`string`, `string` \| `undefined`\> |

#### Returns

[`InitialSuperuser`](#initialsuperuser) \| `null`
