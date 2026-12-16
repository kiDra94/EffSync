---
description: "contexts/identity-access/presentation/dto/login.dto in EffSync's backend code: its exports and their doc comments."
---

# contexts/identity-access/presentation/dto/login.dto

## Classes

### LoginDto

Body of POST /api/auth/login.

#### Constructors

##### Constructor

```ts
new LoginDto(): LoginDto;
```

###### Returns

[`LoginDto`](#logindto)

#### Properties

| Property | Type | Description |
| ------ | ------ | ------ |
| <a id="property-identifier"></a> `identifier` | `string` | The username or the e-mail address. |
| <a id="property-password"></a> `password` | `string` | The password. No length rules here, so no password another flow accepted is refused. |
