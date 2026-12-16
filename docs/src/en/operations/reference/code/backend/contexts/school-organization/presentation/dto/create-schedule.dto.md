---
description: "contexts/school-organization/presentation/dto/create-schedule.dto in EffSync's backend code: its exports and their doc comments."
---

# contexts/school-organization/presentation/dto/create-schedule.dto

## Classes

### CreateScheduleDto

Body of POST /api/schedules.

#### Constructors

##### Constructor

```ts
new CreateScheduleDto(): CreateScheduleDto;
```

###### Returns

[`CreateScheduleDto`](#createscheduledto)

#### Properties

| Property | Type | Description |
| ------ | ------ | ------ |
| <a id="property-name"></a> `name` | `string` | The timetable's name. |
| <a id="property-valid-from"></a> `valid_from?` | `string` | The first day it is valid; before valid_to. |
| <a id="property-valid-to"></a> `valid_to?` | `string` | The last day it is valid. |
