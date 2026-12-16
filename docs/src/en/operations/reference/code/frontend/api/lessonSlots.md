---
description: "api/lessonSlots in EffSync's frontend code: its exports and their doc comments."
---

# api/lessonSlots

## Functions

### createLessonSlot()

```ts
function createLessonSlot(slotData): Promise<any>;
```

Lesson-slot CRUD for the schedules area (GOALS.md M36), used by the lesson editor (#156 LE2).

#### Parameters

| Parameter | Type |
| ------ | ------ |
| `slotData` | `any` |

#### Returns

`Promise`\<`any`\>

***

### deleteLessonSlot()

```ts
function deleteLessonSlot(id): Promise<boolean>;
```

Lesson-slot CRUD for the schedules area (GOALS.md M36), used by the lesson editor (#156 LE2).

#### Parameters

| Parameter | Type |
| ------ | ------ |
| `id` | `any` |

#### Returns

`Promise`\<`boolean`\>

***

### fetchAllLessonSlots()

```ts
function fetchAllLessonSlots(): Promise<any>;
```

lesson-slot CRUD for the schedules area, GOALS.md M36 (the calendar reads /mine since #147 FE11)

#### Returns

`Promise`\<`any`\>

***

### fetchLessonSlotById()

```ts
function fetchLessonSlotById(id): Promise<any>;
```

lesson-slot CRUD for the schedules area, GOALS.md M36

#### Parameters

| Parameter | Type |
| ------ | ------ |
| `id` | `any` |

#### Returns

`Promise`\<`any`\>

***

### fetchMyLessonSlots()

```ts
function fetchMyLessonSlots(): Promise<any>;
```

#147 FE7 (decision K2): the signed-in user's own lessons, with names.

#### Returns

`Promise`\<`any`\>

***

### updateLessonSlot()

```ts
function updateLessonSlot(id, slotData): Promise<any>;
```

Lesson-slot CRUD for the schedules area (GOALS.md M36), used by the lesson editor (#156 LE2).

#### Parameters

| Parameter | Type |
| ------ | ------ |
| `id` | `any` |
| `slotData` | `any` |

#### Returns

`Promise`\<`any`\>
