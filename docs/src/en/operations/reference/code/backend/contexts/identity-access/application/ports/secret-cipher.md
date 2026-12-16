---
description: "contexts/identity-access/application/ports/secret-cipher in EffSync's backend code: its exports and their doc comments."
---

# contexts/identity-access/application/ports/secret-cipher

## Classes

### `abstract` SecretCipher

Encrypts the TOTP secrets at rest (port; AES-256-GCM in infrastructure).

#### Extended by

- [`AesGcmSecretCipher`](../../infrastructure/security/aes-gcm-secret-cipher.md#aesgcmsecretcipher)

#### Constructors

##### Constructor

```ts
new SecretCipher(): SecretCipher;
```

###### Returns

[`SecretCipher`](#abstract-secretcipher)

#### Methods

##### decrypt()

```ts
abstract decrypt(stored): string;
```

Throws for a tampered value or another key.

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `stored` | `string` |

###### Returns

`string`

##### encrypt()

```ts
abstract encrypt(plain): string;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `plain` | `string` |

###### Returns

`string`
