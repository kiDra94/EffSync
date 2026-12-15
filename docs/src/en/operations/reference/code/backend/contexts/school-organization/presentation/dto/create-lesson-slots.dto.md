---
description: "contexts/school-organization/presentation/dto/create-lesson-slots.dto in EffSync's backend code: its exports and their doc comments."
---

# contexts/school-organization/presentation/dto/create-lesson-slots.dto

## Classes

### CreateLessonSlotDto

Body of POST /api/lesson-slots: one lesson of a timetable.

#### Constructors

##### Constructor

```ts
new CreateLessonSlotDto(): CreateLessonSlotDto;
```

###### Returns

[`CreateLessonSlotDto`](#createlessonslotdto)

#### Properties

| Property | Type | Description |
| ------ | ------ | ------ |
| <a id="property-day-of-week"></a> `day_of_week` | `number` | The weekday, 1 (Monday) to 7 (Sunday). |
| <a id="property-end-time"></a> `end_time?` | `string` | When the lesson ends, as an ISO 8601 time; only the time of day counts. |
| <a id="property-lesson-number"></a> `lesson_number` | `number` | The lesson's number in the day; the first lesson is 1. |
| <a id="property-room-id"></a> `room_id?` | `number` | The room of the lesson. |
| <a id="property-schedule-id"></a> `schedule_id` | `number` | The timetable the lesson belongs to. |
| <a id="property-start-time"></a> `start_time?` | `string` | When the lesson starts, as an ISO 8601 time; only the time of day counts. |
| <a id="property-subject-id"></a> `subject_id?` | `number` | The lesson's subject. |
| <a id="property-teacher-id"></a> `teacher_id?` | `number` | The teacher who gives the lesson. |
