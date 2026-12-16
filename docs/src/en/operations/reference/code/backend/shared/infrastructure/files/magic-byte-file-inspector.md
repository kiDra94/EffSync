---
description: "shared/infrastructure/files/magic-byte-file-inspector in EffSync's backend code: its exports and their doc comments."
---

# shared/infrastructure/files/magic-byte-file-inspector

## Classes

### MagicByteFileInspector

Recognizes the common file types by their first bytes (magic bytes).

#### Extends

- [`FileInspector`](../../application/file-inspector.md#abstract-fileinspector)

#### Constructors

##### Constructor

```ts
new MagicByteFileInspector(): MagicByteFileInspector;
```

###### Returns

[`MagicByteFileInspector`](#magicbytefileinspector)

###### Inherited from

[`FileInspector`](../../application/file-inspector.md#abstract-fileinspector).[`constructor`](../../application/file-inspector.md#constructor)

#### Methods

##### detectMime()

```ts
detectMime(content): string | null;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `content` | `Buffer`\<`ArrayBufferLike`\> \| `Uint8Array`\<`ArrayBufferLike`\> |

###### Returns

`string` \| `null`

###### Overrides

[`FileInspector`](../../application/file-inspector.md#abstract-fileinspector).[`detectMime`](../../application/file-inspector.md#detectmime)
