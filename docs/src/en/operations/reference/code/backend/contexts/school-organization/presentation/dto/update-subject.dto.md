---
description: "contexts/school-organization/presentation/dto/update-subject.dto in EffSync's backend code: its exports and their doc comments."
---

# contexts/school-organization/presentation/dto/update-subject.dto

## Classes

### UpdateSubjectDto

Body of PATCH /api/subjects/\{id\}: the fields to change.

#### Extends

- `Partial`\<[`CreateSubjectDto`](create-subject.dto.md#createsubjectdto)\>

#### Constructors

##### Constructor

```ts
new UpdateSubjectDto(...args): UpdateSubjectDto;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| ...`args` | `any`[] |

###### Returns

[`UpdateSubjectDto`](#updatesubjectdto)

###### Inherited from

`PartialType(CreateSubjectDto).constructor`

#### Properties

| Property | Type | Description | Overrides | Inherited from |
| ------ | ------ | ------ | ------ | ------ |
| <a id="property-name"></a> `name?` | `string` | The new name; left out, it stays; never empty. | [`CreateSubjectDto`](create-subject.dto.md#createsubjectdto).[`name`](create-subject.dto.md#property-name) | - |
| <a id="property-short-name"></a> `short_name?` | `string` | The short name, such as POS. | - | [`CreateSubjectDto`](create-subject.dto.md#createsubjectdto).[`short_name`](create-subject.dto.md#property-short-name) |
