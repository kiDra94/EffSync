---
description: "contexts/documents-notes/application/ports/document-storage in EffSync's backend code: its exports and their doc comments."
---

# contexts/documents-notes/application/ports/document-storage

## Classes

### `abstract` DocumentStorage

Files of documents stored on disk before blobs (port; the local file
system in infrastructure). New uploads are stored as blobs.

#### Extended by

- [`LocalDocumentStorage`](../../infrastructure/local-document-storage.md#localdocumentstorage)

#### Constructors

##### Constructor

```ts
new DocumentStorage(): DocumentStorage;
```

###### Returns

[`DocumentStorage`](#abstract-documentstorage)

#### Methods

##### open()

```ts
abstract open(filePath): Readable;
```

The stored file; 404 if there is none or it is missing.

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `filePath` | `string` \| `null` \| `undefined` |

###### Returns

`Readable`

##### remove()

```ts
abstract remove(filePath): Promise<void>;
```

Removes the stored file if it still exists.

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `filePath` | `string` |

###### Returns

`Promise`\<`void`\>
