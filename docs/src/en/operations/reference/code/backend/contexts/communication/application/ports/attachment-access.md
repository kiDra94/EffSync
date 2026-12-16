---
description: "contexts/communication/application/ports/attachment-access in EffSync's backend code: its exports and their doc comments."
---

# contexts/communication/application/ports/attachment-access

## Classes

### `abstract` AttachmentAccess

#147 FE12 (decision K12): whether a user may read a document, so a chat
message can only name a document its sender may read (otherwise sending it
would open a foreign document to the room). By the user's own rights, not
through a room it was sent in, so a room's grant isn't passed on (FE12
review). Bound to documents-notes' access rules in the infrastructure.

#### Extended by

- [`DocumentAttachmentAccess`](../../infrastructure/document-attachment-access.md#documentattachmentaccess)

#### Constructors

##### Constructor

```ts
new AttachmentAccess(): AttachmentAccess;
```

###### Returns

[`AttachmentAccess`](#abstract-attachmentaccess)

#### Methods

##### canRead()

```ts
abstract canRead(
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
