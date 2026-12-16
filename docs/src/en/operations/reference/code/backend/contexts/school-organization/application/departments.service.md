---
description: "contexts/school-organization/application/departments.service in EffSync's backend code: its exports and their doc comments."
---

# contexts/school-organization/application/departments.service

## Classes

### DepartmentsService

Departments (T26, M36): managed with manage_classes, read by everyone.

#### Constructors

##### Constructor

```ts
new DepartmentsService(departments): DepartmentsService;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `departments` | [`DepartmentRepository`](ports/school-catalog.repository.md#abstract-departmentrepository) |

###### Returns

[`DepartmentsService`](#departmentsservice)

#### Methods

##### create()

```ts
create(input): Promise<{
}>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `input` | [`DepartmentInput`](school-inputs.md#departmentinput) & `object` |

###### Returns

`Promise`\<\{
\}\>

##### findAll()

```ts
findAll(): Promise<DepartmentWithCount[]>;
```

###### Returns

`Promise`\<[`DepartmentWithCount`](ports/school-records.md#departmentwithcount)[]\>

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
  department_id: number;
  message: string;
}>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `id` | `number` |

###### Returns

`Promise`\<\{
  `department_id`: `number`;
  `message`: `string`;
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
| `input` | [`DepartmentInput`](school-inputs.md#departmentinput) |

###### Returns

`Promise`\<\{
\}\>
