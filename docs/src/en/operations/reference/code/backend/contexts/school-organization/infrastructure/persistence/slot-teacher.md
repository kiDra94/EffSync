---
description: "contexts/school-organization/infrastructure/persistence/slot-teacher in EffSync's backend code: its exports and their doc comments."
---

# contexts/school-organization/infrastructure/persistence/slot-teacher

## Type Aliases

### TeacherNames

```ts
type TeacherNames = 
  | {
  users_teachers_teacher_idTousers: {
     firstname: string | null;
     lastname: string | null;
  };
}
  | null;
```

The teacher's names as WITH_TEACHER reads them; null without a teacher.

## Variables

### WITH\_TEACHER

```ts
const WITH_TEACHER: object;
```

#153 FG1 (G4): a lesson slot's teacher, read with the slot. teacher_id is
the user's id (decision K2), the name is on the user.

#### Type Declaration

| Name | Type | Default value |
| ------ | ------ | ------ |
| <a id="property-teachers"></a> `teachers` | `object` | - |
| `teachers.select` | `object` | - |
| `teachers.select.users_teachers_teacher_idTousers` | `object` | - |
| `teachers.select.users_teachers_teacher_idTousers.select` | `object` | - |
| `teachers.select.users_teachers_teacher_idTousers.select.firstname` | `true` | `true` |
| `teachers.select.users_teachers_teacher_idTousers.select.lastname` | `true` | `true` |

## Functions

### withTeacherName()

```ts
function withTeacherName<T>(__namedParameters): Omit<T, "teachers"> & Pick<SlotWithTeacher, "teacher_name">;
```

The slot with `teacher_name` ("Vorname Nachname", null without a teacher).

#### Type Parameters

| Type Parameter |
| ------ |
| <a id="type-parameter-t"></a> `T` *extends* `object` |

#### Parameters

| Parameter | Type |
| ------ | ------ |
| `__namedParameters` | `T` |

#### Returns

`Omit`\<`T`, `"teachers"`\> & `Pick`\<[`SlotWithTeacher`](../../application/ports/school-records.md#slotwithteacher), `"teacher_name"`\>
