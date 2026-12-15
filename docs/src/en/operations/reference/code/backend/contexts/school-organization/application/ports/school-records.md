---
description: "contexts/school-organization/application/ports/school-records in EffSync's backend code: its exports and their doc comments."
---

# contexts/school-organization/application/ports/school-records

## Interfaces

### AssignablePeople

Who can be assigned to a class: the users with a student or teacher profile.

#### Properties

| Property | Type |
| ------ | ------ |
| <a id="property-students"></a> `students` | ([`Person`](#person) & `object`)[] |
| <a id="property-teachers"></a> `teachers` | [`Person`](#person)[] |

***

### ClassDetails

A class with its members (decision D2).

#### Extends

- `Omit`\<[`ClassSummary`](#classsummary), `"student_count"` \| `"teacher_count"`\>

#### Properties

| Property | Type | Inherited from |
| ------ | ------ | ------ |
| <a id="property-class-id"></a> `class_id` | `number` | [`ClassSummary`](#classsummary).[`class_id`](#property-class-id-1) |
| <a id="property-department"></a> `department` | \| \{ `department_id`: `number`; `name`: `string` \| `null`; \} \| `null` | [`ClassSummary`](#classsummary).[`department`](#property-department-1) |
| <a id="property-department-id"></a> `department_id` | `number` \| `null` | [`ClassSummary`](#classsummary).[`department_id`](#property-department-id-1) |
| <a id="property-head-teacher"></a> `head_teacher` | [`Person`](#person) \| `null` | [`ClassSummary`](#classsummary).[`head_teacher`](#property-head-teacher-1) |
| <a id="property-head-teacher-id"></a> `head_teacher_id` | `number` \| `null` | [`ClassSummary`](#classsummary).[`head_teacher_id`](#property-head-teacher-id-1) |
| <a id="property-name"></a> `name` | `string` \| `null` | [`ClassSummary`](#classsummary).[`name`](#property-name-1) |
| <a id="property-schedule"></a> `schedule` | \| \{ `name`: `string` \| `null`; `schedule_id`: `number`; `valid_from`: `Date` \| `null`; `valid_to`: `Date` \| `null`; \} \| `null` | - |
| <a id="property-schedule-id"></a> `schedule_id` | `number` \| `null` | [`ClassSummary`](#classsummary).[`schedule_id`](#property-schedule-id-1) |
| <a id="property-students-1"></a> `students` | [`Person`](#person)[] | - |
| <a id="property-teachers-1"></a> `teachers` | [`Person`](#person)[] | - |

***

### ClassSummary

A class in the list (M36).

#### Properties

| Property | Type |
| ------ | ------ |
| <a id="property-class-id-1"></a> `class_id` | `number` |
| <a id="property-department-1"></a> `department` | \| \{ `department_id`: `number`; `name`: `string` \| `null`; \} \| `null` |
| <a id="property-department-id-1"></a> `department_id` | `number` \| `null` |
| <a id="property-head-teacher-1"></a> `head_teacher` | [`Person`](#person) \| `null` |
| <a id="property-head-teacher-id-1"></a> `head_teacher_id` | `number` \| `null` |
| <a id="property-name-1"></a> `name` | `string` \| `null` |
| <a id="property-schedule-id-1"></a> `schedule_id` | `number` \| `null` |
| <a id="property-student-count"></a> `student_count` | `number` |
| <a id="property-teacher-count"></a> `teacher_count` | `number` |

***

### Person

A student or teacher as the school views show them: the name, no e-mail.

#### Properties

| Property | Type |
| ------ | ------ |
| <a id="property-firstname"></a> `firstname` | `string` |
| <a id="property-lastname"></a> `lastname` | `string` |
| <a id="property-user-id"></a> `user_id` | `number` |
| <a id="property-username"></a> `username` | `string` |

## Type Aliases

### ClassRecord

```ts
type ClassRecord = Prisma.classesGetPayload<object>;
```

A class's row.

***

### DepartmentRecord

```ts
type DepartmentRecord = Prisma.departmentsGetPayload<object>;
```

A department's row.

***

### DepartmentWithCount

```ts
type DepartmentWithCount = DepartmentRecord & object;
```

A department with its number of classes.

#### Type Declaration

| Name | Type |
| ------ | ------ |
| `class_count` | `number` |

***

### LessonSlotRecord

```ts
type LessonSlotRecord = Prisma.lesson_slotsGetPayload<object>;
```

A lesson's row.

***

### MyLessonSlot

```ts
type MyLessonSlot = SlotWithTeacher & object;
```

#147 FE7 (decision K2): one of the user's own lessons, with the names the
dashboard shows (null where the slot has none).

#### Type Declaration

| Name | Type |
| ------ | ------ |
| `class_name` | `string` \| `null` |
| `room_name` | `string` \| `null` |
| `subject_name` | `string` \| `null` |

***

### RoomRecord

```ts
type RoomRecord = Prisma.roomsGetPayload<object>;
```

A room's row.

***

### ScheduleDetails

```ts
type ScheduleDetails = Prisma.schedulesGetPayload<{
  include: {
     classes: {
        include: {
           students: {
              include: {
                 users: {
                    select: {
                       firstname: true;
                       lastname: true;
                       user_id: true;
                       username: true;
                    };
                 };
              };
           };
        };
     };
  };
}> & object;
```

A timetable with its classes, their students, and its lessons.

#### Type Declaration

| Name | Type |
| ------ | ------ |
| `lesson_slots` | [`SlotWithTeacher`](#slotwithteacher)[] |

***

### ScheduleRecord

```ts
type ScheduleRecord = Prisma.schedulesGetPayload<object>;
```

A timetable's row.

***

### ScheduleWithClassesAndSlots

```ts
type ScheduleWithClassesAndSlots = Prisma.schedulesGetPayload<{
  include: {
     classes: true;
  };
}> & object;
```

A timetable with its classes and lessons.

#### Type Declaration

| Name | Type |
| ------ | ------ |
| `lesson_slots` | [`SlotWithTeacher`](#slotwithteacher)[] |

***

### SlotWithTeacher

```ts
type SlotWithTeacher = LessonSlotRecord & object;
```

#153 FG1 (G4): a lesson slot with its teacher's name (null without one).

#### Type Declaration

| Name | Type |
| ------ | ------ |
| `teacher_name` | `string` \| `null` |

***

### SubjectRecord

```ts
type SubjectRecord = Prisma.subjectsGetPayload<object>;
```

A subject's row.
