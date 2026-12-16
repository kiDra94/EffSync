---
description: "contexts/school-organization/presentation/departments.controller in EffSync's backend code: its exports and their doc comments."
---

# contexts/school-organization/presentation/departments.controller

## Classes

### DepartmentsController

The routes of /api/departments.

#### Constructors

##### Constructor

```ts
new DepartmentsController(departmentsService): DepartmentsController;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `departmentsService` | [`DepartmentsService`](../application/departments.service.md#departmentsservice) |

###### Returns

[`DepartmentsController`](#departmentscontroller)

#### Methods

##### create()

```ts
create(createDepartmentDto): Promise<{
}>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `createDepartmentDto` | [`CreateDepartmentDto`](dto/create-department.dto.md#createdepartmentdto) |

###### Returns

`Promise`\<\{
\}\>

##### findAll()

```ts
findAll(): Promise<DepartmentWithCount[]>;
```

###### Returns

`Promise`\<[`DepartmentWithCount`](../application/ports/school-records.md#departmentwithcount)[]\>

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
update(id, updateDepartmentDto): Promise<{
}>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `id` | `number` |
| `updateDepartmentDto` | [`UpdateDepartmentDto`](dto/update-department.dto.md#updatedepartmentdto) |

###### Returns

`Promise`\<\{
\}\>
