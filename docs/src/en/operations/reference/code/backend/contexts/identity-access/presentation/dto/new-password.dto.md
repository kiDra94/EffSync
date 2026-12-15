---
description: "contexts/identity-access/presentation/dto/new-password.dto in EffSync's backend code: its exports and their doc comments."
---

# contexts/identity-access/presentation/dto/new-password.dto

## Classes

### NewPasswordDto

Body of POST /auth/set-new-password: the same rules as on registration.

#### Constructors

##### Constructor

```ts
new NewPasswordDto(): NewPasswordDto;
```

###### Returns

[`NewPasswordDto`](#newpassworddto)

#### Properties

| Property | Type | Description |
| ------ | ------ | ------ |
| <a id="property-password"></a> `password` | `string` | The new password, 7–32 characters. |
