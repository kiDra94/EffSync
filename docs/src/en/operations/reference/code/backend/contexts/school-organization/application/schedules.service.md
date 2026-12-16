---
description: "contexts/school-organization/application/schedules.service in EffSync's backend code: its exports and their doc comments."
---

# contexts/school-organization/application/schedules.service

## Classes

### SchedulesService

The timetables and the dates they are valid from and to.

#### Constructors

##### Constructor

```ts
new SchedulesService(schedules): SchedulesService;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `schedules` | [`ScheduleRepository`](ports/schedule.repository.md#abstract-schedulerepository) |

###### Returns

[`SchedulesService`](#schedulesservice)

#### Methods

##### create()

```ts
create(input): Promise<ScheduleWithClassesAndSlots>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `input` | [`ScheduleInput`](school-inputs.md#scheduleinput) & `object` |

###### Returns

`Promise`\<[`ScheduleWithClassesAndSlots`](ports/school-records.md#schedulewithclassesandslots)\>

##### findAll()

```ts
findAll(): Promise<ScheduleWithClassesAndSlots[]>;
```

###### Returns

`Promise`\<[`ScheduleWithClassesAndSlots`](ports/school-records.md#schedulewithclassesandslots)[]\>

##### findOne()

```ts
findOne(id): Promise<ScheduleDetails>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `id` | `number` |

###### Returns

`Promise`\<[`ScheduleDetails`](ports/school-records.md#scheduledetails)\>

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
update(id, input): Promise<ScheduleWithClassesAndSlots>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `id` | `number` |
| `input` | [`ScheduleInput`](school-inputs.md#scheduleinput) |

###### Returns

`Promise`\<[`ScheduleWithClassesAndSlots`](ports/school-records.md#schedulewithclassesandslots)\>
