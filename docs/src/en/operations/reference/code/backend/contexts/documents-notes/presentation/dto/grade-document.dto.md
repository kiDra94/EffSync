---
description: "contexts/documents-notes/presentation/dto/grade-document.dto in EffSync's backend code: its exports and their doc comments."
---

# contexts/documents-notes/presentation/dto/grade-document.dto

## Classes

### GradeDocumentDto

Body of PATCH /api/documents/\{id\}/grade: the grade and the feedback on a
submission.

#### Constructors

##### Constructor

```ts
new GradeDocumentDto(): GradeDocumentDto;
```

###### Returns

[`GradeDocumentDto`](#gradedocumentdto)

#### Properties

| Property | Type | Description |
| ------ | ------ | ------ |
| <a id="property-feedback"></a> `feedback?` | `string` | The teacher's feedback on the submission. |
| <a id="property-grade"></a> `grade?` | `string` | The grade, as the teacher writes it (such as 1 or sehr gut). |
