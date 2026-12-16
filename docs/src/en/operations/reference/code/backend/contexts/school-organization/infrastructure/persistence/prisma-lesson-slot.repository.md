---
description: "contexts/school-organization/infrastructure/persistence/prisma-lesson-slot.repository in EffSync's backend code: its exports and their doc comments."
---

# contexts/school-organization/infrastructure/persistence/prisma-lesson-slot.repository

## Classes

### PrismaLessonSlotRepository

Lesson slots on Prisma: the queries LessonSlotService made before M22.

#### Extends

- [`LessonSlotRepository`](../../application/ports/lesson-slot.repository.md#abstract-lessonslotrepository)

#### Constructors

##### Constructor

```ts
new PrismaLessonSlotRepository(unitOfWork): PrismaLessonSlotRepository;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `unitOfWork` | [`PrismaUnitOfWork`](../../../../shared/infrastructure/prisma/prisma-unit-of-work.md#prismaunitofwork) |

###### Returns

[`PrismaLessonSlotRepository`](#prismalessonslotrepository)

###### Overrides

[`LessonSlotRepository`](../../application/ports/lesson-slot.repository.md#abstract-lessonslotrepository).[`constructor`](../../application/ports/lesson-slot.repository.md#constructor)

#### Methods

##### create()

```ts
create(slot): Prisma__lesson_slotsClient<{
}, never, DefaultArgs, PrismaClientOptions>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `slot` | [`NewLessonSlot`](../../application/school-inputs.md#newlessonslot) |

###### Returns

`Prisma__lesson_slotsClient`\<\{
\}, `never`, `DefaultArgs`, `PrismaClientOptions`\>

###### Overrides

[`LessonSlotRepository`](../../application/ports/lesson-slot.repository.md#abstract-lessonslotrepository).[`create`](../../application/ports/lesson-slot.repository.md#create)

##### delete()

```ts
delete(slotId): Prisma__lesson_slotsClient<{
}, never, DefaultArgs, PrismaClientOptions>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `slotId` | `number` |

###### Returns

`Prisma__lesson_slotsClient`\<\{
\}, `never`, `DefaultArgs`, `PrismaClientOptions`\>

###### Overrides

[`LessonSlotRepository`](../../application/ports/lesson-slot.repository.md#abstract-lessonslotrepository).[`delete`](../../application/ports/lesson-slot.repository.md#delete)

##### findAll()

```ts
findAll(): PrismaPromise<object[]>;
```

###### Returns

`PrismaPromise`\<`object`[]\>

###### Overrides

[`LessonSlotRepository`](../../application/ports/lesson-slot.repository.md#abstract-lessonslotrepository).[`findAll`](../../application/ports/lesson-slot.repository.md#findall)

##### findById()

```ts
findById(slotId): Prisma__lesson_slotsClient<
  | {
}
| null, null, DefaultArgs, PrismaClientOptions>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `slotId` | `number` |

###### Returns

`Prisma__lesson_slotsClient`\<
  \| \{
\}
  \| `null`, `null`, `DefaultArgs`, `PrismaClientOptions`\>

###### Overrides

[`LessonSlotRepository`](../../application/ports/lesson-slot.repository.md#abstract-lessonslotrepository).[`findById`](../../application/ports/lesson-slot.repository.md#findbyid)

##### findForUser()

```ts
findForUser(userId): Promise<object[]>;
```

The slots a user teaches or (as a student) has through the class's schedule.

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `userId` | `number` |

###### Returns

`Promise`\<`object`[]\>

###### Overrides

[`LessonSlotRepository`](../../application/ports/lesson-slot.repository.md#abstract-lessonslotrepository).[`findForUser`](../../application/ports/lesson-slot.repository.md#findforuser)

##### findOnDay()

```ts
findOnDay(scheduleId, dayOfWeek): PrismaPromise<object[]>;
```

#156 LE1: a timetable's lessons on one weekday (1 = Monday).

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `scheduleId` | `number` |
| `dayOfWeek` | `number` |

###### Returns

`PrismaPromise`\<`object`[]\>

###### Overrides

[`LessonSlotRepository`](../../application/ports/lesson-slot.repository.md#abstract-lessonslotrepository).[`findOnDay`](../../application/ports/lesson-slot.repository.md#findonday)

##### lockSchedule()

```ts
lockSchedule(scheduleId): Promise<void>;
```

#156 LE1 review: in a transaction, waits for other writes to the
timetable's lessons, so two at once can't both pass the overlap check.

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `scheduleId` | `number` |

###### Returns

`Promise`\<`void`\>

###### Overrides

[`LessonSlotRepository`](../../application/ports/lesson-slot.repository.md#abstract-lessonslotrepository).[`lockSchedule`](../../application/ports/lesson-slot.repository.md#lockschedule)

##### missingReferences()

```ts
missingReferences(ids): Promise<LessonSlotReference[]>;
```

#156 LE1: which of the given ids point to no row.

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `ids` | `Partial`\<`Record`\<[`LessonSlotReference`](../../application/school-inputs.md#lessonslotreference), `number`\>\> |

###### Returns

`Promise`\<[`LessonSlotReference`](../../application/school-inputs.md#lessonslotreference)[]\>

###### Overrides

[`LessonSlotRepository`](../../application/ports/lesson-slot.repository.md#abstract-lessonslotrepository).[`missingReferences`](../../application/ports/lesson-slot.repository.md#missingreferences)

##### update()

```ts
update(slotId, slot): Prisma__lesson_slotsClient<{
}, never, DefaultArgs, PrismaClientOptions>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `slotId` | `number` |
| `slot` | [`LessonSlotInput`](../../application/school-inputs.md#lessonslotinput) |

###### Returns

`Prisma__lesson_slotsClient`\<\{
\}, `never`, `DefaultArgs`, `PrismaClientOptions`\>

###### Overrides

[`LessonSlotRepository`](../../application/ports/lesson-slot.repository.md#abstract-lessonslotrepository).[`update`](../../application/ports/lesson-slot.repository.md#update)
