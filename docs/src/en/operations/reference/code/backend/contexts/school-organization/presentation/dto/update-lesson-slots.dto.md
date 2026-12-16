---
description: "contexts/school-organization/presentation/dto/update-lesson-slots.dto in EffSync's backend code: its exports and their doc comments."
---

# contexts/school-organization/presentation/dto/update-lesson-slots.dto

## Classes

### UpdateLessonSlotDto

Body of PATCH /api/lesson-slots/\{id\}: the fields to change.

#### Extends

- `Partial`\<[`CreateLessonSlotDto`](create-lesson-slots.dto.md#createlessonslotdto)\>

#### Constructors

##### Constructor

```ts
new UpdateLessonSlotDto(): UpdateLessonSlotDto;
```

###### Returns

[`UpdateLessonSlotDto`](#updatelessonslotdto)

###### Inherited from

`PartialType(CreateLessonSlotDto).constructor`

##### Constructor

```ts
new UpdateLessonSlotDto(...args): UpdateLessonSlotDto;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| ...`args` | `any`[] |

###### Returns

[`UpdateLessonSlotDto`](#updatelessonslotdto)

###### Inherited from

`PartialType(CreateLessonSlotDto).constructor`

#### Properties

| Property | Type | Description | Inherited from |
| ------ | ------ | ------ | ------ |
| <a id="property-day-of-week"></a> `day_of_week?` | `number` | The weekday, 1 (Monday) to 7 (Sunday). | [`CreateLessonSlotDto`](create-lesson-slots.dto.md#createlessonslotdto).[`day_of_week`](create-lesson-slots.dto.md#property-day-of-week) |
| <a id="property-end-time"></a> `end_time?` | `string` | When the lesson ends, as an ISO 8601 time; only the time of day counts. | [`CreateLessonSlotDto`](create-lesson-slots.dto.md#createlessonslotdto).[`end_time`](create-lesson-slots.dto.md#property-end-time) |
| <a id="property-lesson-number"></a> `lesson_number?` | `number` | The lesson's number in the day; the first lesson is 1. | [`CreateLessonSlotDto`](create-lesson-slots.dto.md#createlessonslotdto).[`lesson_number`](create-lesson-slots.dto.md#property-lesson-number) |
| <a id="property-room-id"></a> `room_id?` | `number` | The room of the lesson. | [`CreateLessonSlotDto`](create-lesson-slots.dto.md#createlessonslotdto).[`room_id`](create-lesson-slots.dto.md#property-room-id) |
| <a id="property-schedule-id"></a> `schedule_id?` | `number` | The timetable the lesson belongs to. | [`CreateLessonSlotDto`](create-lesson-slots.dto.md#createlessonslotdto).[`schedule_id`](create-lesson-slots.dto.md#property-schedule-id) |
| <a id="property-start-time"></a> `start_time?` | `string` | When the lesson starts, as an ISO 8601 time; only the time of day counts. | [`CreateLessonSlotDto`](create-lesson-slots.dto.md#createlessonslotdto).[`start_time`](create-lesson-slots.dto.md#property-start-time) |
| <a id="property-subject-id"></a> `subject_id?` | `number` | The lesson's subject. | [`CreateLessonSlotDto`](create-lesson-slots.dto.md#createlessonslotdto).[`subject_id`](create-lesson-slots.dto.md#property-subject-id) |
| <a id="property-teacher-id"></a> `teacher_id?` | `number` | The teacher who gives the lesson. | [`CreateLessonSlotDto`](create-lesson-slots.dto.md#createlessonslotdto).[`teacher_id`](create-lesson-slots.dto.md#property-teacher-id) |
