---
description: "contexts/school-organization/presentation/dto/update-schedule.dto in EffSync's backend code: its exports and their doc comments."
---

# contexts/school-organization/presentation/dto/update-schedule.dto

## Classes

### UpdateScheduleDto

Body of PATCH /api/schedules/\{id\}: the fields to change.

#### Extends

- `Partial`\<[`CreateScheduleDto`](create-schedule.dto.md#createscheduledto)\>

#### Constructors

##### Constructor

```ts
new UpdateScheduleDto(): UpdateScheduleDto;
```

###### Returns

[`UpdateScheduleDto`](#updatescheduledto)

###### Inherited from

`PartialType(CreateScheduleDto).constructor`

##### Constructor

```ts
new UpdateScheduleDto(...args): UpdateScheduleDto;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| ...`args` | `any`[] |

###### Returns

[`UpdateScheduleDto`](#updatescheduledto)

###### Inherited from

`PartialType(CreateScheduleDto).constructor`

#### Properties

| Property | Type | Description | Inherited from |
| ------ | ------ | ------ | ------ |
| <a id="property-name"></a> `name?` | `string` | The timetable's name. | [`CreateScheduleDto`](create-schedule.dto.md#createscheduledto).[`name`](create-schedule.dto.md#property-name) |
| <a id="property-valid-from"></a> `valid_from?` | `string` | The first day it is valid; before valid_to. | [`CreateScheduleDto`](create-schedule.dto.md#createscheduledto).[`valid_from`](create-schedule.dto.md#property-valid-from) |
| <a id="property-valid-to"></a> `valid_to?` | `string` | The last day it is valid. | [`CreateScheduleDto`](create-schedule.dto.md#createscheduledto).[`valid_to`](create-schedule.dto.md#property-valid-to) |
