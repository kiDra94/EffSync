---
description: "contexts/school-organization/presentation/schedules.controller in EffSync's backend code: its exports and their doc comments."
---

# contexts/school-organization/presentation/schedules.controller

## Classes

### SchedulesController

The routes of /api/schedules: the timetables.

#### Constructors

##### Constructor

```ts
new SchedulesController(schedulesService): SchedulesController;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `schedulesService` | [`SchedulesService`](../application/schedules.service.md#schedulesservice) |

###### Returns

[`SchedulesController`](#schedulescontroller)

#### Methods

##### create()

```ts
create(createScheduleDto): Promise<ScheduleWithClassesAndSlots>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `createScheduleDto` | [`CreateScheduleDto`](dto/create-schedule.dto.md#createscheduledto) |

###### Returns

`Promise`\<[`ScheduleWithClassesAndSlots`](../application/ports/school-records.md#schedulewithclassesandslots)\>

##### findAll()

```ts
findAll(): Promise<ScheduleWithClassesAndSlots[]>;
```

###### Returns

`Promise`\<[`ScheduleWithClassesAndSlots`](../application/ports/school-records.md#schedulewithclassesandslots)[]\>

##### findOne()

```ts
findOne(id): Promise<ScheduleDetails>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `id` | `number` |

###### Returns

`Promise`\<[`ScheduleDetails`](../application/ports/school-records.md#scheduledetails)\>

##### remove()

```ts
remove(id): Promise<{
}>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `id` | `number` |

###### Returns

`Promise`\<\{
\}\>

##### update()

```ts
update(id, updateScheduleDto): Promise<ScheduleWithClassesAndSlots>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `id` | `number` |
| `updateScheduleDto` | [`UpdateScheduleDto`](dto/update-schedule.dto.md#updatescheduledto) |

###### Returns

`Promise`\<[`ScheduleWithClassesAndSlots`](../application/ports/school-records.md#schedulewithclassesandslots)\>
