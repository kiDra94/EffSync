---
description: "contexts/identity-access/presentation/dto/verify-email.dto in EffSync's backend code: its exports and their doc comments."
---

# contexts/identity-access/presentation/dto/verify-email.dto

## Classes

### VerifyEmailDto

Body of POST /auth/verify-email (#174 SR10): the token from the mail's link.

#### Constructors

##### Constructor

```ts
new VerifyEmailDto(): VerifyEmailDto;
```

###### Returns

[`VerifyEmailDto`](#verifyemaildto)

#### Properties

| Property | Type | Description |
| ------ | ------ | ------ |
| <a id="property-token"></a> `token` | `string` | The token from the confirmation mail's link. |
