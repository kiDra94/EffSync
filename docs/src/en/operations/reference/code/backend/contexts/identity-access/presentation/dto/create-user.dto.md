---
description: "contexts/identity-access/presentation/dto/create-user.dto in EffSync's backend code: its exports and their doc comments."
---

# contexts/identity-access/presentation/dto/create-user.dto

## Classes

### CreateUserDto

Body of POST /api/auth/register and of POST /api/users.

#### Constructors

##### Constructor

```ts
new CreateUserDto(): CreateUserDto;
```

###### Returns

[`CreateUserDto`](#createuserdto)

#### Properties

| Property | Type | Description |
| ------ | ------ | ------ |
| <a id="property-email"></a> `email` | `string` | The e-mail address; the account signs in once it is confirmed. |
| <a id="property-firstname"></a> `firstname` | `string` | At least 3 characters. |
| <a id="property-lastname"></a> `lastname` | `string` | At least 3 characters. |
| <a id="property-password"></a> `password` | `string` | 7–32 characters. |
| <a id="property-username"></a> `username` | `string` | 7–32 characters, unique; others see it in the app. |
