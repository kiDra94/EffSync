---
description: "contexts/school-organization/presentation/subjects.controller in EffSync's backend code: its exports and their doc comments."
---

# contexts/school-organization/presentation/subjects.controller

## Classes

### SubjectsController

The routes of /api/subjects.

#### Constructors

##### Constructor

```ts
new SubjectsController(subjectsService): SubjectsController;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `subjectsService` | [`SubjectsService`](../application/subjects.service.md#subjectsservice) |

###### Returns

[`SubjectsController`](#subjectscontroller)

#### Methods

##### create()

```ts
create(createSubjectDto): Promise<{
}>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `createSubjectDto` | [`CreateSubjectDto`](dto/create-subject.dto.md#createsubjectdto) |

###### Returns

`Promise`\<\{
\}\>

##### findAll()

```ts
findAll(): Promise<object[]>;
```

###### Returns

`Promise`\<`object`[]\>

##### findOne()

```ts
findOne(id): Promise<{
}>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `id` | `number` |

###### Returns

`Promise`\<\{
\}\>

##### remove()

```ts
remove(id): Promise<{
  message: string;
  subject_id: number;
}>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `id` | `number` |

###### Returns

`Promise`\<\{
  `message`: `string`;
  `subject_id`: `number`;
\}\>

##### update()

```ts
update(id, updateSubjectDto): Promise<{
}>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `id` | `number` |
| `updateSubjectDto` | [`UpdateSubjectDto`](dto/update-subject.dto.md#updatesubjectdto) |

###### Returns

`Promise`\<\{
\}\>
