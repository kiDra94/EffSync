---
description: "contexts/identity-access/infrastructure/security/aes-gcm-secret-cipher in EffSync's backend code: its exports and their doc comments."
---

# contexts/identity-access/infrastructure/security/aes-gcm-secret-cipher

## Classes

### AesGcmSecretCipher

AES-256-GCM with TWO_FACTOR_ENCRYPTION_KEY (decision Q8d, M32), which
config validation requires as 32 bytes in hex. Stored as
"v1:\<iv\>:\<auth tag\>:\<ciphertext\>" in base64; the tag makes a changed value
fail instead of decrypting to garbage.

#### Extends

- [`SecretCipher`](../../application/ports/secret-cipher.md#abstract-secretcipher)

#### Constructors

##### Constructor

```ts
new AesGcmSecretCipher(config): AesGcmSecretCipher;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `config` | `ConfigService` |

###### Returns

[`AesGcmSecretCipher`](#aesgcmsecretcipher)

###### Overrides

[`SecretCipher`](../../application/ports/secret-cipher.md#abstract-secretcipher).[`constructor`](../../application/ports/secret-cipher.md#constructor)

#### Methods

##### decrypt()

```ts
decrypt(stored): string;
```

Throws for a tampered value or another key.

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `stored` | `string` |

###### Returns

`string`

###### Overrides

[`SecretCipher`](../../application/ports/secret-cipher.md#abstract-secretcipher).[`decrypt`](../../application/ports/secret-cipher.md#decrypt)

##### encrypt()

```ts
encrypt(plain): string;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `plain` | `string` |

###### Returns

`string`

###### Overrides

[`SecretCipher`](../../application/ports/secret-cipher.md#abstract-secretcipher).[`encrypt`](../../application/ports/secret-cipher.md#encrypt)
