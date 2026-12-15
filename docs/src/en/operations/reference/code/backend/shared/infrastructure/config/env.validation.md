---
description: "shared/infrastructure/config/env.validation in EffSync's backend code: its exports and their doc comments."
---

# shared/infrastructure/config/env.validation

## Functions

### validateEnv()

```ts
function validateEnv(config): Record<string, unknown>;
```

Stops the start when a required variable is missing or malformed: the
secrets, the two-factor key, the sign-in limit, and in production a JWT
secret too weak or left as in the example.

#### Parameters

| Parameter | Type |
| ------ | ------ |
| `config` | `Record`\<`string`, `unknown`\> |

#### Returns

`Record`\<`string`, `unknown`\>
