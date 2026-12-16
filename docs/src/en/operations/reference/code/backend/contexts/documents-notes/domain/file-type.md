---
description: "contexts/documents-notes/domain/file-type in EffSync's backend code: its exports and their doc comments."
---

# contexts/documents-notes/domain/file-type

## Variables

### ALLOWED\_EXTENSIONS

```ts
const ALLOWED_EXTENSIONS: Set<string>;
```

Which uploads are accepted (M19): the allowed extensions, the MIME types
their content must have, and a safe stored file name. Pure rules; the
magic-byte detection is in infrastructure.

## Functions

### contentContradictsExtension()

```ts
function contentContradictsExtension(extension, detectedMime): boolean;
```

Whether the content contradicts the extension: detected as another type,
or not detected for a type that must be.

#### Parameters

| Parameter | Type |
| ------ | ------ |
| `extension` | `string` |
| `detectedMime` | `string` \| `null` |

#### Returns

`boolean`

***

### downloadContentType()

```ts
function downloadContentType(storedMime): string;
```

The Content-Type of a download: the known text types as plain text, the
other known types as they are, anything else (an older row's text/html or image/svg+xml) as
bytes. A browser never gets HTML or SVG from a document.

#### Parameters

| Parameter | Type |
| ------ | ------ |
| `storedMime` | `string` \| `null` |

#### Returns

`string`

***

### extensionOf()

```ts
function extensionOf(fileName): string;
```

The lower-case extension with its dot, like path.extname.

#### Parameters

| Parameter | Type |
| ------ | ------ |
| `fileName` | `string` |

#### Returns

`string`

***

### sanitizeFileName()

```ts
function sanitizeFileName(fileName): string;
```

A file name without path parts or control and special characters.

#### Parameters

| Parameter | Type |
| ------ | ------ |
| `fileName` | `string` |

#### Returns

`string`

***

### storedMimeType()

```ts
function storedMimeType(extension): string;
```

#174 SR4 (SECURITY_REVIEW.md Vuln 3): the type an upload is stored with,
from its extension alone. The client's Content-Type is never used: it was
how a .txt became text/html.

#### Parameters

| Parameter | Type |
| ------ | ------ |
| `extension` | `string` |

#### Returns

`string`
