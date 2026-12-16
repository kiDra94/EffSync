---
description: "contexts/communication/domain/chat-attachment in EffSync's backend code: its exports and their doc comments."
---

# contexts/communication/domain/chat-attachment

## Functions

### attachedDocumentId()

```ts
function attachedDocumentId(filePath): number | null;
```

#147 FE12 (decision K12): a chat attachment is a document, named in the
message's file_path as "document:\<id\>". The id, or null for anything else.

#### Parameters

| Parameter | Type |
| ------ | ------ |
| `filePath` | `string` |

#### Returns

`number` \| `null`
