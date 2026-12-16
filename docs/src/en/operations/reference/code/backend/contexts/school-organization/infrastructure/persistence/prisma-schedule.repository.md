---
description: "contexts/school-organization/infrastructure/persistence/prisma-schedule.repository in EffSync's backend code: its exports and their doc comments."
---

# contexts/school-organization/infrastructure/persistence/prisma-schedule.repository

## Classes

### PrismaScheduleRepository

Schedules (port); the queries SchedulesService made before M22 (G1).

#### Extends

- [`ScheduleRepository`](../../application/ports/schedule.repository.md#abstract-schedulerepository)

#### Constructors

##### Constructor

```ts
new PrismaScheduleRepository(unitOfWork): PrismaScheduleRepository;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `unitOfWork` | [`PrismaUnitOfWork`](../../../../shared/infrastructure/prisma/prisma-unit-of-work.md#prismaunitofwork) |

###### Returns

[`PrismaScheduleRepository`](#prismaschedulerepository)

###### Overrides

[`ScheduleRepository`](../../application/ports/schedule.repository.md#abstract-schedulerepository).[`constructor`](../../application/ports/schedule.repository.md#constructor)

#### Methods

##### countLessonSlots()

```ts
countLessonSlots(scheduleId): PrismaPromise<number>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `scheduleId` | `number` |

###### Returns

`PrismaPromise`\<`number`\>

###### Overrides

[`ScheduleRepository`](../../application/ports/schedule.repository.md#abstract-schedulerepository).[`countLessonSlots`](../../application/ports/schedule.repository.md#countlessonslots)

##### create()

```ts
create(data): Promise<Omit<object & object & object, "lesson_slots"> & object>;
```

Created, with its classes and lesson slots.

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `data` | [`ScheduleData`](../../application/ports/schedule.repository.md#scheduledata) |

###### Returns

`Promise`\<`Omit`\<`object` & `object` & `object`, `"lesson_slots"`\> & `object`\>

###### Overrides

[`ScheduleRepository`](../../application/ports/schedule.repository.md#abstract-schedulerepository).[`create`](../../application/ports/schedule.repository.md#create)

##### delete()

```ts
delete(scheduleId): Promise<null>;
```

The deleted schedule; null while classes still refer to it (M36).

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `scheduleId` | `number` |

###### Returns

`Promise`\<`null`\>

###### Overrides

[`ScheduleRepository`](../../application/ports/schedule.repository.md#abstract-schedulerepository).[`delete`](../../application/ports/schedule.repository.md#delete)

##### findAll()

```ts
findAll(): Promise<(Omit<object & object & object, "lesson_slots"> & object)[]>;
```

All, newest first, with their classes and lesson slots.

###### Returns

`Promise`\<(`Omit`\<`object` & `object` & `object`, `"lesson_slots"`\> & `object`)[]\>

###### Overrides

[`ScheduleRepository`](../../application/ports/schedule.repository.md#abstract-schedulerepository).[`findAll`](../../application/ports/schedule.repository.md#findall)

##### findById()

```ts
findById(scheduleId): Prisma__schedulesClient<
  | {
}
| null, null, DefaultArgs, PrismaClientOptions>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `scheduleId` | `number` |

###### Returns

`Prisma__schedulesClient`\<
  \| \{
\}
  \| `null`, `null`, `DefaultArgs`, `PrismaClientOptions`\>

###### Overrides

[`ScheduleRepository`](../../application/ports/schedule.repository.md#abstract-schedulerepository).[`findById`](../../application/ports/schedule.repository.md#findbyid)

##### findDetailed()

```ts
findDetailed(scheduleId): Promise<
  | Omit<object & object & object, "lesson_slots"> & object
| null>;
```

With its classes (their students and users) and lesson slots.

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `scheduleId` | `number` |

###### Returns

`Promise`\<
  \| `Omit`\<`object` & `object` & `object`, `"lesson_slots"`\> & `object`
  \| `null`\>

###### Overrides

[`ScheduleRepository`](../../application/ports/schedule.repository.md#abstract-schedulerepository).[`findDetailed`](../../application/ports/schedule.repository.md#finddetailed)

##### update()

```ts
update(scheduleId, data): Promise<Omit<object & object & object, "lesson_slots"> & object>;
```

Updated, with its classes and lesson slots.

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `scheduleId` | `number` |
| `data` | [`ScheduleData`](../../application/ports/schedule.repository.md#scheduledata) |

###### Returns

`Promise`\<`Omit`\<`object` & `object` & `object`, `"lesson_slots"`\> & `object`\>

###### Overrides

[`ScheduleRepository`](../../application/ports/schedule.repository.md#abstract-schedulerepository).[`update`](../../application/ports/schedule.repository.md#update)
