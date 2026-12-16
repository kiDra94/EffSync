---
description: "contexts/documents-notes/infrastructure/local-document-storage in EffSync's backend code: its exports and their doc comments."
---

# contexts/documents-notes/infrastructure/local-document-storage

## Classes

### LocalDocumentStorage

Document files under UPLOAD_DIR on the local disk (uploads before the blobs).

#### Extends

- [`DocumentStorage`](../application/ports/document-storage.md#abstract-documentstorage)

#### Constructors

##### Constructor

```ts
new LocalDocumentStorage(): LocalDocumentStorage;
```

###### Returns

[`LocalDocumentStorage`](#localdocumentstorage)

###### Inherited from

[`DocumentStorage`](../application/ports/document-storage.md#abstract-documentstorage).[`constructor`](../application/ports/document-storage.md#constructor)

#### Methods

##### open()

```ts
open(filePath): Readable;
```

The stored file; 404 if there is none or it is missing.

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `filePath` | `string` \| `null` \| `undefined` |

###### Returns

`Readable`

###### Overrides

[`DocumentStorage`](../application/ports/document-storage.md#abstract-documentstorage).[`open`](../application/ports/document-storage.md#open)

##### remove()

```ts
remove(filePath): Promise<void>;
```

Removes the stored file if it still exists.

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `filePath` | `string` |

###### Returns

`Promise`\<`void`\>

###### Overrides

[`DocumentStorage`](../application/ports/document-storage.md#abstract-documentstorage).[`remove`](../application/ports/document-storage.md#remove)
