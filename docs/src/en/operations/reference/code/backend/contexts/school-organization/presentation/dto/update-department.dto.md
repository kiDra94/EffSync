---
description: "contexts/school-organization/presentation/dto/update-department.dto in EffSync's backend code: its exports and their doc comments."
---

# contexts/school-organization/presentation/dto/update-department.dto

## Classes

### UpdateDepartmentDto

Body of PATCH /api/departments/\{id\}.

#### Extends

- `Partial`\<[`CreateDepartmentDto`](create-department.dto.md#createdepartmentdto)\>

#### Constructors

##### Constructor

```ts
new UpdateDepartmentDto(): UpdateDepartmentDto;
```

###### Returns

[`UpdateDepartmentDto`](#updatedepartmentdto)

###### Inherited from

`PartialType(CreateDepartmentDto).constructor`

##### Constructor

```ts
new UpdateDepartmentDto(...args): UpdateDepartmentDto;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| ...`args` | `any`[] |

###### Returns

[`UpdateDepartmentDto`](#updatedepartmentdto)

###### Inherited from

`PartialType(CreateDepartmentDto).constructor`

#### Properties

| Property | Type | Description | Overrides |
| ------ | ------ | ------ | ------ |
| <a id="property-name"></a> `name?` | `string` | The new name; left out, it stays; never empty. | [`CreateDepartmentDto`](create-department.dto.md#createdepartmentdto).[`name`](create-department.dto.md#property-name) |
