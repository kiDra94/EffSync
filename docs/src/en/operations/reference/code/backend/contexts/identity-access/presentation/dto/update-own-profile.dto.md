---
description: "contexts/identity-access/presentation/dto/update-own-profile.dto in EffSync's backend code: its exports and their doc comments."
---

# contexts/identity-access/presentation/dto/update-own-profile.dto

## Classes

### UpdateOwnProfileDto

PATCH /users/me (#147 FE16, decisions K13, K17): the own first and last
name, with CreateUserDto's rules. The e-mail, the username and the roles
stay with the administration; the ValidationPipe refuses other fields
(forbidNonWhitelisted).

#### Constructors

##### Constructor

```ts
new UpdateOwnProfileDto(): UpdateOwnProfileDto;
```

###### Returns

[`UpdateOwnProfileDto`](#updateownprofiledto)

#### Properties

| Property | Type | Description |
| ------ | ------ | ------ |
| <a id="property-firstname"></a> `firstname?` | `string` | The new first name, at least 3 characters; left out, it stays. |
| <a id="property-lastname"></a> `lastname?` | `string` | The new last name, at least 3 characters; left out, it stays. |
