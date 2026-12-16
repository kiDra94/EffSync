---
description: "contexts/documents-notes/presentation/dto/upload-document.dto in EffSync's backend code: its exports and their doc comments."
---

# contexts/documents-notes/presentation/dto/upload-document.dto

## Classes

### UploadDocumentDto

The form fields of POST /api/documents/upload, next to the file.

#### Constructors

##### Constructor

```ts
new UploadDocumentDto(): UploadDocumentDto;
```

###### Returns

[`UploadDocumentDto`](#uploaddocumentdto)

#### Properties

| Property | Type | Description |
| ------ | ------ | ------ |
| <a id="property-taskid"></a> `taskId?` | `number` | The task the document is handed in for; the uploader must be allowed to link to it. |
