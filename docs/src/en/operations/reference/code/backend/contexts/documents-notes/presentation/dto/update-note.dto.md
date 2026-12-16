---
description: "contexts/documents-notes/presentation/dto/update-note.dto in EffSync's backend code: its exports and their doc comments."
---

# contexts/documents-notes/presentation/dto/update-note.dto

## Classes

### UpdateNoteDto

Body of PATCH /api/notes/\{id\}: the fields to change.

#### Extends

- `Partial`\<[`CreateNoteDto`](create-note.dto.md#createnotedto)\>

#### Constructors

##### Constructor

```ts
new UpdateNoteDto(): UpdateNoteDto;
```

###### Returns

[`UpdateNoteDto`](#updatenotedto)

###### Inherited from

`PartialType(CreateNoteDto).constructor`

##### Constructor

```ts
new UpdateNoteDto(...args): UpdateNoteDto;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| ...`args` | `any`[] |

###### Returns

[`UpdateNoteDto`](#updatenotedto)

###### Inherited from

`PartialType(CreateNoteDto).constructor`

#### Properties

| Property | Type | Description | Inherited from |
| ------ | ------ | ------ | ------ |
| <a id="property-description"></a> `description?` | `string` | The note's text. | [`CreateNoteDto`](create-note.dto.md#createnotedto).[`description`](create-note.dto.md#property-description) |
| <a id="property-priority"></a> `priority?` | `"low"` \| `"medium"` \| `"high"` | The priority by its name, when priority_id is left out. | `PartialType(CreateNoteDto).priority` |
| <a id="property-priority-id"></a> `priority_id?` | `number` | The priority by its id; wins over priority. | [`CreateNoteDto`](create-note.dto.md#createnotedto).[`priority_id`](create-note.dto.md#property-priority-id) |
| <a id="property-subject-id"></a> `subject_id?` | `number` | The subject the note belongs to. | [`CreateNoteDto`](create-note.dto.md#createnotedto).[`subject_id`](create-note.dto.md#property-subject-id) |
| <a id="property-title"></a> `title?` | `string` | The note's title. | [`CreateNoteDto`](create-note.dto.md#createnotedto).[`title`](create-note.dto.md#property-title) |
