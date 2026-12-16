---
description: "contexts/school-organization/application/ports/lesson-slot.repository in EffSync's backend code: its exports and their doc comments."
---

# contexts/school-organization/application/ports/lesson-slot.repository

## Classes

### `abstract` LessonSlotRepository

Lesson slots (port); the queries LessonSlotService made before M22.

#### Extended by

- [`PrismaLessonSlotRepository`](../../infrastructure/persistence/prisma-lesson-slot.repository.md#prismalessonslotrepository)

#### Constructors

##### Constructor

```ts
new LessonSlotRepository(): LessonSlotRepository;
```

###### Returns

[`LessonSlotRepository`](#abstract-lessonslotrepository)

#### Methods

##### create()

```ts
abstract create(slot): Promise<{
}>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `slot` | [`NewLessonSlot`](../school-inputs.md#newlessonslot) |

###### Returns

`Promise`\<\{
\}\>

##### delete()

```ts
abstract delete(slotId): Promise<{
}>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `slotId` | `number` |

###### Returns

`Promise`\<\{
\}\>

##### findAll()

```ts
abstract findAll(): Promise<object[]>;
```

###### Returns

`Promise`\<`object`[]\>

##### findById()

```ts
abstract findById(slotId): Promise<
  | {
}
| null>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `slotId` | `number` |

###### Returns

`Promise`\<
  \| \{
\}
  \| `null`\>

##### findForUser()

```ts
abstract findForUser(userId): Promise<MyLessonSlot[]>;
```

The slots a user teaches or (as a student) has through the class's schedule.

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `userId` | `number` |

###### Returns

`Promise`\<[`MyLessonSlot`](school-records.md#mylessonslot)[]\>

##### findOnDay()

```ts
abstract findOnDay(scheduleId, dayOfWeek): Promise<object[]>;
```

#156 LE1: a timetable's lessons on one weekday (1 = Monday).

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `scheduleId` | `number` |
| `dayOfWeek` | `number` |

###### Returns

`Promise`\<`object`[]\>

##### lockSchedule()

```ts
abstract lockSchedule(scheduleId): Promise<void>;
```

#156 LE1 review: in a transaction, waits for other writes to the
timetable's lessons, so two at once can't both pass the overlap check.

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `scheduleId` | `number` |

###### Returns

`Promise`\<`void`\>

##### missingReferences()

```ts
abstract missingReferences(ids): Promise<LessonSlotReference[]>;
```

#156 LE1: which of the given ids point to no row.

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `ids` | `Partial`\<`Record`\<[`LessonSlotReference`](../school-inputs.md#lessonslotreference), `number`\>\> |

###### Returns

`Promise`\<[`LessonSlotReference`](../school-inputs.md#lessonslotreference)[]\>

##### update()

```ts
abstract update(slotId, slot): Promise<{
}>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `slotId` | `number` |
| `slot` | [`LessonSlotInput`](../school-inputs.md#lessonslotinput) |

###### Returns

`Promise`\<\{
\}\>
