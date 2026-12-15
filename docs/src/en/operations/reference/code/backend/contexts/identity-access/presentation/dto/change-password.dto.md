---
description: "contexts/identity-access/presentation/dto/change-password.dto in EffSync's backend code: its exports and their doc comments."
---

# contexts/identity-access/presentation/dto/change-password.dto

## Classes

### ChangePasswordDto

Body of POST /auth/change-password (T47, M27).

#### Constructors

##### Constructor

```ts
new ChangePasswordDto(): ChangePasswordDto;
```

###### Returns

[`ChangePasswordDto`](#changepassworddto)

#### Properties

| Property | Type | Description |
| ------ | ------ | ------ |
| <a id="property-current-password"></a> `current_password` | `string` | The password the account has now. |
| <a id="property-new-password"></a> `new_password` | `string` | The new password, 7–32 characters, the same rules as on registration. |
