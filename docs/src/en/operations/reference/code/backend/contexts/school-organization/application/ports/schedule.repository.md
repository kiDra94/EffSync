---
description: "contexts/school-organization/application/ports/schedule.repository in EffSync's backend code: its exports and their doc comments."
---

# contexts/school-organization/application/ports/schedule.repository

## Classes

### `abstract` ScheduleRepository

Schedules (port); the queries SchedulesService made before M22 (G1).

#### Extended by

- [`PrismaScheduleRepository`](../../infrastructure/persistence/prisma-schedule.repository.md#prismaschedulerepository)

#### Constructors

##### Constructor

```ts
new ScheduleRepository(): ScheduleRepository;
```

###### Returns

[`ScheduleRepository`](#abstract-schedulerepository)

#### Methods

##### countLessonSlots()

```ts
abstract countLessonSlots(scheduleId): Promise<number>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `scheduleId` | `number` |

###### Returns

`Promise`\<`number`\>

##### create()

```ts
abstract create(data): Promise<ScheduleWithClassesAndSlots>;
```

Created, with its classes and lesson slots.

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `data` | [`ScheduleData`](#scheduledata) |

###### Returns

`Promise`\<[`ScheduleWithClassesAndSlots`](school-records.md#schedulewithclassesandslots)\>

##### delete()

```ts
abstract delete(scheduleId): Promise<
  | {
}
| null>;
```

The deleted schedule; null while classes still refer to it (M36).

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `scheduleId` | `number` |

###### Returns

`Promise`\<
  \| \{
\}
  \| `null`\>

##### findAll()

```ts
abstract findAll(): Promise<ScheduleWithClassesAndSlots[]>;
```

All, newest first, with their classes and lesson slots.

###### Returns

`Promise`\<[`ScheduleWithClassesAndSlots`](school-records.md#schedulewithclassesandslots)[]\>

##### findById()

```ts
abstract findById(scheduleId): Promise<
  | {
}
| null>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `scheduleId` | `number` |

###### Returns

`Promise`\<
  \| \{
\}
  \| `null`\>

##### findDetailed()

```ts
abstract findDetailed(scheduleId): Promise<ScheduleDetails | null>;
```

With its classes (their students and users) and lesson slots.

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `scheduleId` | `number` |

###### Returns

`Promise`\<[`ScheduleDetails`](school-records.md#scheduledetails) \| `null`\>

##### update()

```ts
abstract update(scheduleId, data): Promise<ScheduleWithClassesAndSlots>;
```

Updated, with its classes and lesson slots.

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `scheduleId` | `number` |
| `data` | [`ScheduleData`](#scheduledata) |

###### Returns

`Promise`\<[`ScheduleWithClassesAndSlots`](school-records.md#schedulewithclassesandslots)\>

## Interfaces

### ScheduleData

The data of a schedule as stored.

#### Properties

| Property | Type |
| ------ | ------ |
| <a id="property-name"></a> `name` | `string` \| `null` |
| <a id="property-valid-from"></a> `valid_from` | `Date` \| `null` |
| <a id="property-valid-to"></a> `valid_to` | `Date` \| `null` |
