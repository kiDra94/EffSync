---
description: "contexts/school-organization/application/subjects.service in EffSync's backend code: its exports and their doc comments."
---

# contexts/school-organization/application/subjects.service

## Classes

### SubjectsService

Subjects (T26, M36): managed with manage_classes, read by everyone.

#### Constructors

##### Constructor

```ts
new SubjectsService(subjects): SubjectsService;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `subjects` | [`SubjectRepository`](ports/school-catalog.repository.md#abstract-subjectrepository) |

###### Returns

[`SubjectsService`](#subjectsservice)

#### Methods

##### create()

```ts
create(input): Promise<{
}>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `input` | [`SubjectInput`](school-inputs.md#subjectinput) & `object` |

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
update(id, input): Promise<{
}>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `id` | `number` |
| `input` | [`SubjectInput`](school-inputs.md#subjectinput) |

###### Returns

`Promise`\<\{
\}\>
