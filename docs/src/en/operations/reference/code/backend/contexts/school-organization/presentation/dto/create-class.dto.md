---
description: "contexts/school-organization/presentation/dto/create-class.dto in EffSync's backend code: its exports and their doc comments."
---

# contexts/school-organization/presentation/dto/create-class.dto

## Classes

### CreateClassDto

Body of POST /api/classes.

#### Constructors

##### Constructor

```ts
new CreateClassDto(): CreateClassDto;
```

###### Returns

[`CreateClassDto`](#createclassdto)

#### Properties

| Property | Type | Description |
| ------ | ------ | ------ |
| <a id="property-department-id"></a> `department_id?` | `number` | The department the class belongs to. |
| <a id="property-head-teacher-id"></a> `head_teacher_id?` | `number` | The class's head teacher. |
| <a id="property-name"></a> `name` | `string` | The class's name, such as 5AHIT. |
| <a id="property-schedule-id"></a> `schedule_id?` | `number` | The class's timetable. |
