---
description: "contexts/school-organization/application/school-inputs in EffSync's backend code: its exports and their doc comments."
---

# contexts/school-organization/application/school-inputs

## Interfaces

### ClassInput

What the school-organization use cases accept (the DTOs satisfy them).

#### Properties

| Property | Type |
| ------ | ------ |
| <a id="property-department-id"></a> `department_id?` | `number` |
| <a id="property-head-teacher-id"></a> `head_teacher_id?` | `number` |
| <a id="property-name"></a> `name?` | `string` |
| <a id="property-schedule-id"></a> `schedule_id?` | `number` |

***

### DepartmentInput

A department's fields.

#### Properties

| Property | Type |
| ------ | ------ |
| <a id="property-name-1"></a> `name?` | `string` |

***

### LessonSlotInput

A lesson's fields; the times as ISO 8601.

#### Properties

| Property | Type |
| ------ | ------ |
| <a id="property-day-of-week"></a> `day_of_week?` | `number` |
| <a id="property-end-time"></a> `end_time?` | `string` |
| <a id="property-lesson-number"></a> `lesson_number?` | `number` |
| <a id="property-room-id"></a> `room_id?` | `number` |
| <a id="property-schedule-id-1"></a> `schedule_id?` | `number` |
| <a id="property-start-time"></a> `start_time?` | `string` |
| <a id="property-subject-id"></a> `subject_id?` | `number` |
| <a id="property-teacher-id"></a> `teacher_id?` | `number` |

***

### RoomInput

A room's fields.

#### Properties

| Property | Type |
| ------ | ------ |
| <a id="property-building"></a> `building?` | `string` |
| <a id="property-capacity"></a> `capacity?` | `number` |
| <a id="property-name-2"></a> `name?` | `string` |
| <a id="property-type"></a> `type?` | `string` |

***

### ScheduleInput

A timetable's fields; the dates as ISO 8601.

#### Properties

| Property | Type |
| ------ | ------ |
| <a id="property-name-3"></a> `name?` | `string` |
| <a id="property-valid-from"></a> `valid_from?` | `string` |
| <a id="property-valid-to"></a> `valid_to?` | `string` |

***

### SubjectInput

A subject's fields.

#### Properties

| Property | Type |
| ------ | ------ |
| <a id="property-name-4"></a> `name?` | `string` |
| <a id="property-short-name"></a> `short_name?` | `string` |

## Type Aliases

### LessonSlotReference

```ts
type LessonSlotReference = "schedule" | "subject" | "room" | "teacher";
```

#156 LE1: the rows a lesson slot points to.

***

### NewLessonSlot

```ts
type NewLessonSlot = LessonSlotInput & object;
```

A new lesson slot: the schedule, day and lesson number are required.

#### Type Declaration

| Name | Type |
| ------ | ------ |
| `day_of_week` | `number` |
| `lesson_number` | `number` |
| `schedule_id` | `number` |
