---
description: "contexts/school-organization/presentation/dto/update-class.dto in EffSync's backend code: its exports and their doc comments."
---

# contexts/school-organization/presentation/dto/update-class.dto

## Classes

### UpdateClassDto

Body of PATCH /api/classes/\{id\}: the fields to change.

#### Extends

- `Partial`\<[`CreateClassDto`](create-class.dto.md#createclassdto)\>

#### Constructors

##### Constructor

```ts
new UpdateClassDto(): UpdateClassDto;
```

###### Returns

[`UpdateClassDto`](#updateclassdto)

###### Inherited from

`PartialType(CreateClassDto).constructor`

##### Constructor

```ts
new UpdateClassDto(...args): UpdateClassDto;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| ...`args` | `any`[] |

###### Returns

[`UpdateClassDto`](#updateclassdto)

###### Inherited from

`PartialType(CreateClassDto).constructor`

#### Properties

| Property | Type | Description | Overrides | Inherited from |
| ------ | ------ | ------ | ------ | ------ |
| <a id="property-department-id"></a> `department_id?` | `number` | The department the class belongs to. | - | [`CreateClassDto`](create-class.dto.md#createclassdto).[`department_id`](create-class.dto.md#property-department-id) |
| <a id="property-head-teacher-id"></a> `head_teacher_id?` | `number` | The class's head teacher. | - | [`CreateClassDto`](create-class.dto.md#createclassdto).[`head_teacher_id`](create-class.dto.md#property-head-teacher-id) |
| <a id="property-name"></a> `name?` | `string` | The new name; left out, it stays; never empty. | [`CreateClassDto`](create-class.dto.md#createclassdto).[`name`](create-class.dto.md#property-name) | - |
| <a id="property-schedule-id"></a> `schedule_id?` | `number` | The class's timetable. | - | [`CreateClassDto`](create-class.dto.md#createclassdto).[`schedule_id`](create-class.dto.md#property-schedule-id) |
