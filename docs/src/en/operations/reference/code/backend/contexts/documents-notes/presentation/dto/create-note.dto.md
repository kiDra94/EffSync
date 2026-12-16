---
description: "contexts/documents-notes/presentation/dto/create-note.dto in EffSync's backend code: its exports and their doc comments."
---

# contexts/documents-notes/presentation/dto/create-note.dto

## Classes

### CreateNoteDto

Body of POST /api/notes.

#### Constructors

##### Constructor

```ts
new CreateNoteDto(): CreateNoteDto;
```

###### Returns

[`CreateNoteDto`](#createnotedto)

#### Properties

| Property | Type | Description |
| ------ | ------ | ------ |
| <a id="property-description"></a> `description` | `string` | The note's text. |
| <a id="property-priority"></a> `priority?` | `"low"` \| `"medium"` \| `"high"` | The priority by its name, when priority_id is left out. |
| <a id="property-priority-id"></a> `priority_id?` | `number` | The priority by its id; wins over priority. |
| <a id="property-subject-id"></a> `subject_id?` | `number` | The subject the note belongs to. |
| <a id="property-title"></a> `title` | `string` | The note's title. |
