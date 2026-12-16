---
description: "shared/application/file-inspector in EffSync's backend code: its exports and their doc comments."
---

# shared/application/file-inspector

## Classes

### `abstract` FileInspector

Recognizes a file's type from its content (port; magic bytes in
infrastructure). Shared: document uploads and avatars (M27) use it.

#### Extended by

- [`MagicByteFileInspector`](../infrastructure/files/magic-byte-file-inspector.md#magicbytefileinspector)

#### Constructors

##### Constructor

```ts
new FileInspector(): FileInspector;
```

###### Returns

[`FileInspector`](#abstract-fileinspector)

#### Methods

##### detectMime()

```ts
abstract detectMime(content): string | null;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `content` | `Buffer`\<`ArrayBufferLike`\> \| `Uint8Array`\<`ArrayBufferLike`\> |

###### Returns

`string` \| `null`
