---
description: "contexts/identity-access/presentation/dto/forgot-password.dto in EffSync's backend code: its exports and their doc comments."
---

# contexts/identity-access/presentation/dto/forgot-password.dto

## Classes

### ForgotPasswordDto

Body of POST /auth/forgot-password (T52).

#### Constructors

##### Constructor

```ts
new ForgotPasswordDto(): ForgotPasswordDto;
```

###### Returns

[`ForgotPasswordDto`](#forgotpassworddto)

#### Properties

| Property | Type | Description |
| ------ | ------ | ------ |
| <a id="property-email"></a> `email` | `string` | The account's address. The answer is the same whether an account has it or not. |
