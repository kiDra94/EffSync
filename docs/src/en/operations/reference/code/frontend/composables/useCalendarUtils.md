---
description: "composables/useCalendarUtils in EffSync's frontend code: its exports and their doc comments."
---

# composables/useCalendarUtils

## Functions

### formatDateKey()

```ts
function formatDateKey(dateInput): string;
```

The date as YYYY-MM-DD in local time, or an empty string for an invalid date.

#### Parameters

| Parameter | Type |
| ------ | ------ |
| `dateInput` | `any` |

#### Returns

`string`

***

### getIsoWeek()

```ts
function getIsoWeek(dateInput): number;
```

The date's ISO 8601 week number.

#### Parameters

| Parameter | Type |
| ------ | ------ |
| `dateInput` | `any` |

#### Returns

`number`

***

### getWeekDays()

```ts
function getWeekDays(weekStartInput): object[];
```

The seven days from the week's start, each with its date and key.

#### Parameters

| Parameter | Type |
| ------ | ------ |
| `weekStartInput` | `any` |

#### Returns

`object`[]

***

### getWeekStart()

```ts
function getWeekStart(dateInput): Date;
```

The Monday of the date's week.

#### Parameters

| Parameter | Type |
| ------ | ------ |
| `dateInput` | `any` |

#### Returns

`Date`

***

### setDateKeepingTime()

```ts
function setDateKeepingTime(originalDateInput, targetDateKey): string;
```

The date moved to the day of a YYYY-MM-DD key, keeping its time of day: a
task dragged to another day of the calendar.

#### Parameters

| Parameter | Type |
| ------ | ------ |
| `originalDateInput` | `any` |
| `targetDateKey` | `any` |

#### Returns

`string`

***

### shiftDateKey()

```ts
function shiftDateKey(dateKey, days): string | null;
```

The date key `days` days later (earlier when negative); null without a key (M28).

#### Parameters

| Parameter | Type |
| ------ | ------ |
| `dateKey` | `any` |
| `days` | `any` |

#### Returns

`string` \| `null`

***

### weekdayIndex()

```ts
function weekdayIndex(dateInput): number;
```

The weekday counted from Monday: Monday 0 … Sunday 6 (M28).

#### Parameters

| Parameter | Type |
| ------ | ------ |
| `dateInput` | `any` |

#### Returns

`number`
