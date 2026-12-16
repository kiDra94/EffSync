---
description: "contexts/identity-access/application/user-inputs in EffSync's backend code: its exports and their doc comments."
---

# contexts/identity-access/application/user-inputs

## Interfaces

### CreateUserInput

Input of registration and user creation (CreateUserDto in presentation matches it).

#### Properties

| Property | Type |
| ------ | ------ |
| <a id="property-email"></a> `email` | `string` |
| <a id="property-firstname"></a> `firstname` | `string` |
| <a id="property-lastname"></a> `lastname` | `string` |
| <a id="property-password"></a> `password` | `string` |
| <a id="property-username"></a> `username` | `string` |

## Type Aliases

### UpdateUserInput

```ts
type UpdateUserInput = Partial<Omit<CreateUserInput, "password">>;
```

Input of a user update (UpdateUserDto); passwords change through their own flow (M11 review).
