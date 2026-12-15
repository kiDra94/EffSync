---
description: "utils/calendar in EffSync's frontend code: its exports and their doc comments."
---

# utils/calendar

## Functions

### calendarEvent()

```ts
function calendarEvent(
   task, 
   now?, 
   userId?, 
   role?, 
   tasks?
): object;
```

A task as a calendar chip: by its local date (review M28), with the time
unless it is midnight. The tone: done (green, check, decision K6), overdue
(red, warning), in review (purple, eye), else the priority's flag. A
locked task stays where it is; a graded submission only moves for its
creator (Feature #27, FE11 review). Only who may change the deadline
drags it (#174 SR5): the creator, a creator above, Admin and Superuser.

#### Parameters

| Parameter | Type | Default value |
| ------ | ------ | ------ |
| `task` | `any` | `undefined` |
| `now?` | `Date` | `...` |
| `userId?` | `null` | `null` |
| `role?` | `null` | `null` |
| `tasks?` | `any`[] | `[]` |

#### Returns

`object`

| Name | Type | Default value |
| ------ | ------ | ------ |
| `at` | `number` | - |
| `dateKey` | `string` | - |
| `draggable` | `boolean` | - |
| `icon` | `string` | - |
| `id` | `any` | - |
| `task` | `any` | - |
| `time` | `string` | - |
| `title` | `any` | `task.title` |
| `tone` | `string` | - |

***

### calendarTitle()

```ts
function calendarTitle(
   view, 
   date, 
   language
): string;
```

The toolbar's title: "November 2026", "16.–22. November 2026", "Dienstag, 17. November 2026", "2026".

#### Parameters

| Parameter | Type |
| ------ | ------ |
| `view` | `any` |
| `date` | `any` |
| `language` | `any` |

#### Returns

`string`

***

### lessonsOn()

```ts
function lessonsOn(lessons, date): any;
```

The lessons on a date's weekday.

#### Parameters

| Parameter | Type |
| ------ | ------ |
| `lessons` | `any` |
| `date` | `any` |

#### Returns

`any`

***

### monthCells()

```ts
function monthCells(date, now?): object[];
```

The month as six weeks from the Monday before the first, with the days around it.

#### Parameters

| Parameter | Type |
| ------ | ------ |
| `date` | `any` |
| `now?` | `Date` |

#### Returns

`object`[]

***

### myLessons()

```ts
function myLessons(slots, ownUserId?): any;
```

The user's own lessons (decision K7, GET /lesson-slots/mine): `day_of_week`
1 is Monday (the DTO), the column 0; times of day as HH:MM; sorted by start.
The teacher's name (#153 G4) is left out on the signed-in teacher's own
lessons (decision P1): `teacher_id` is the user's id (K2).

#### Parameters

| Parameter | Type | Default value |
| ------ | ------ | ------ |
| `slots` | `any` | `undefined` |
| `ownUserId?` | `null` | `null` |

#### Returns

`any`

***

### weekdayNames()

```ts
function weekdayNames(language, width?): string[];
```

The weekdays from Monday, short ("Mo", "Mon"), in the UI language.

#### Parameters

| Parameter | Type | Default value |
| ------ | ------ | ------ |
| `language` | `any` | `undefined` |
| `width?` | `string` | `'short'` |

#### Returns

`string`[]
