---
description: "contexts/identity-access/presentation/dto/update-user.dto in EffSync's backend code: its exports and their doc comments."
---

# contexts/identity-access/presentation/dto/update-user.dto

## Classes

### UpdateUserDto

Body of PATCH /api/users/\{id\}: CreateUserDto's fields, all optional. No
password here: it can't be stored as is, and would fail with 500 (M11 review).

#### Extends

- `Partial`\<`Omit`\<[`CreateUserDto`](create-user.dto.md#createuserdto), `"password"`\>\>

#### Constructors

##### Constructor

```ts
new UpdateUserDto(): UpdateUserDto;
```

###### Returns

[`UpdateUserDto`](#updateuserdto)

###### Inherited from

`PartialType( OmitType(CreateUserDto, ["password"] as const), ).constructor`

##### Constructor

```ts
new UpdateUserDto(...args): UpdateUserDto;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| ...`args` | `any`[] |

###### Returns

[`UpdateUserDto`](#updateuserdto)

###### Inherited from

`PartialType( OmitType(CreateUserDto, ["password"] as const), ).constructor`

#### Properties

| Property | Type | Description | Inherited from |
| ------ | ------ | ------ | ------ |
| <a id="property-email"></a> `email?` | `string` | The e-mail address; the account signs in once it is confirmed. | [`CreateUserDto`](create-user.dto.md#createuserdto).[`email`](create-user.dto.md#property-email) |
| <a id="property-firstname"></a> `firstname?` | `string` | At least 3 characters. | [`CreateUserDto`](create-user.dto.md#createuserdto).[`firstname`](create-user.dto.md#property-firstname) |
| <a id="property-lastname"></a> `lastname?` | `string` | At least 3 characters. | [`CreateUserDto`](create-user.dto.md#createuserdto).[`lastname`](create-user.dto.md#property-lastname) |
| <a id="property-username"></a> `username?` | `string` | 7–32 characters, unique; others see it in the app. | [`CreateUserDto`](create-user.dto.md#createuserdto).[`username`](create-user.dto.md#property-username) |
