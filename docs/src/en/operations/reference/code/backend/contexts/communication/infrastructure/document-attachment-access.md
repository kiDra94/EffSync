---
description: "contexts/communication/infrastructure/document-attachment-access in EffSync's backend code: its exports and their doc comments."
---

# contexts/communication/infrastructure/document-attachment-access

## Classes

### DocumentAttachmentAccess

AttachmentAccess through documents-notes' access rules (#147 FE12, K12).

#### Extends

- [`AttachmentAccess`](../application/ports/attachment-access.md#abstract-attachmentaccess)

#### Constructors

##### Constructor

```ts
new DocumentAttachmentAccess(access): DocumentAttachmentAccess;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `access` | [`DocumentAccessService`](../../documents-notes/application/document-access.service.md#documentaccessservice) |

###### Returns

[`DocumentAttachmentAccess`](#documentattachmentaccess)

###### Overrides

[`AttachmentAccess`](../application/ports/attachment-access.md#abstract-attachmentaccess).[`constructor`](../application/ports/attachment-access.md#constructor)

#### Methods

##### canRead()

```ts
canRead(
   documentId, 
   userId, 
   role?
): Promise<boolean>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `documentId` | `number` |
| `userId` | `number` |
| `role?` | `string` |

###### Returns

`Promise`\<`boolean`\>

###### Overrides

[`AttachmentAccess`](../application/ports/attachment-access.md#abstract-attachmentaccess).[`canRead`](../application/ports/attachment-access.md#canread)
