---
description: "contexts/identity-access/application/ports/totp in EffSync's backend code: its exports and their doc comments."
---

# contexts/identity-access/application/ports/totp

## Classes

### `abstract` Totp

Time-based one-time passwords, RFC 6238 (port; otplib in infrastructure).

#### Extended by

- [`OtplibTotp`](../../infrastructure/security/otplib-totp.md#otplibtotp)

#### Constructors

##### Constructor

```ts
new Totp(): Totp;
```

###### Returns

[`Totp`](#abstract-totp)

#### Methods

##### generateSecret()

```ts
abstract generateSecret(): string;
```

A new random secret, base32 as authenticator apps take it.

###### Returns

`string`

##### matchStep()

```ts
abstract matchStep(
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

##### provisioning()

```ts
abstract provisioning(secret, accountName): Promise<{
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
