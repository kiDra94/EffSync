---
description: "contexts/school-organization/presentation/dto/class-members.dto in EffSync's backend code: its exports and their doc comments."
---

# contexts/school-organization/presentation/dto/class-members.dto

## Classes

### ReplaceClassStudentsDto

The class's students after the change (decision D2).

#### Constructors

##### Constructor

```ts
new ReplaceClassStudentsDto(): ReplaceClassStudentsDto;
```

###### Returns

[`ReplaceClassStudentsDto`](#replaceclassstudentsdto)

#### Properties

| Property | Type | Description |
| ------ | ------ | ------ |
| <a id="property-student-ids"></a> `student_ids` | `number`[] | Every student of the class afterwards; one that is left out leaves the class. |

***

### ReplaceClassTeachersDto

The class's teachers after the change (decision D2).

#### Constructors

##### Constructor

```ts
new ReplaceClassTeachersDto(): ReplaceClassTeachersDto;
```

###### Returns

[`ReplaceClassTeachersDto`](#replaceclassteachersdto)

#### Properties

| Property | Type | Description |
| ------ | ------ | ------ |
| <a id="property-teacher-ids"></a> `teacher_ids` | `number`[] | Every teacher of the class afterwards; one that is left out leaves the class. |
