---
description: "contexts/school-organization/presentation/dto/create-subject.dto in EffSync's backend code: its exports and their doc comments."
---

# contexts/school-organization/presentation/dto/create-subject.dto

## Classes

### CreateSubjectDto

Body of POST /api/subjects.

#### Constructors

##### Constructor

```ts
new CreateSubjectDto(): CreateSubjectDto;
```

###### Returns

[`CreateSubjectDto`](#createsubjectdto)

#### Properties

| Property | Type | Description |
| ------ | ------ | ------ |
| <a id="property-name"></a> `name` | `string` | The subject's name. |
| <a id="property-short-name"></a> `short_name?` | `string` | The short name, such as POS. |
