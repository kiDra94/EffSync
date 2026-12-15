---
description: "contexts/identity-access/infrastructure/security/otplib-totp in EffSync's backend code: its exports and their doc comments."
---

# contexts/identity-access/infrastructure/security/otplib-totp

## Classes

### OtplibTotp

TOTP with otplib (RFC 6238; Google Authenticator and others, FA-06).

#### Extends

- [`Totp`](../../application/ports/totp.md#abstract-totp)

#### Constructors

##### Constructor

```ts
new OtplibTotp(): OtplibTotp;
```

###### Returns

[`OtplibTotp`](#otplibtotp)

###### Inherited from

[`Totp`](../../application/ports/totp.md#abstract-totp).[`constructor`](../../application/ports/totp.md#constructor)

#### Methods

##### generateSecret()

```ts
generateSecret(): string;
```

A new random secret, base32 as authenticator apps take it.

###### Returns

`string`

###### Overrides

[`Totp`](../../application/ports/totp.md#abstract-totp).[`generateSecret`](../../application/ports/totp.md#generatesecret)

##### matchStep()

```ts
matchStep(
   code, 
   secret, 
   now
): number | null;
```

The 30-second time step the 6-digit code belongs to, one step of clock
drift either way, or null for a wrong code.

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `code` | `string` |
| `secret` | `string` |
| `now` | `Date` |

###### Returns

`number` \| `null`

###### Overrides

[`Totp`](../../application/ports/totp.md#abstract-totp).[`matchStep`](../../application/ports/totp.md#matchstep)

##### provisioning()

```ts
provisioning(secret, accountName): Promise<{
  otpauthUrl: string;
  qrCode: string;
}>;
```

The otpauth:// URL for the apps and its QR code as a data URL.

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `secret` | `string` |
| `accountName` | `string` |

###### Returns

`Promise`\<\{
  `otpauthUrl`: `string`;
  `qrCode`: `string`;
\}\>

###### Overrides

[`Totp`](../../application/ports/totp.md#abstract-totp).[`provisioning`](../../application/ports/totp.md#provisioning)
