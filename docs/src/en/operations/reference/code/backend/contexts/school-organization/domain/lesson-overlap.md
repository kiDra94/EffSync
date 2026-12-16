---
description: "contexts/school-organization/domain/lesson-overlap in EffSync's backend code: its exports and their doc comments."
---

# contexts/school-organization/domain/lesson-overlap

## Type Aliases

### SlotTimes

```ts
type SlotTimes = object;
```

#156 LE1 (decision P1): when two lessons of a timetable collide.

The times are `time` columns, read and written as UTC dates on 1970-01-01
(`1970-01-01T08:00:00.000Z`), so the time of day is the UTC one.

#### Properties

##### day\_of\_week

```ts
day_of_week: number | null;
```

##### end\_time

```ts
end_time: Date | string | null;
```

##### lesson\_number

```ts
lesson_number: number | null;
```

##### slot\_id?

```ts
slot_id?: number;
```

##### start\_time

```ts
start_time: Date | string | null;
```

## Functions

### clockOf()

```ts
function clockOf(time): string;
```

"08:00" for a time, as the week grid shows it.

#### Parameters

| Parameter | Type |
| ------ | ------ |
| `time` | `string` \| `Date` |

#### Returns

`string`

***

### collisionOf()

```ts
function collisionOf<T>(slot, sameDay): T | undefined;
```

The first other lesson on the same day that has the same lesson number or
overlaps in time; lessons that only touch (08:50 end, 08:50 start) don't.
The slot itself (same slot_id) is skipped, so an update doesn't collide.

#### Type Parameters

| Type Parameter |
| ------ |
| <a id="type-parameter-t"></a> `T` *extends* [`SlotTimes`](#slottimes) |

#### Parameters

| Parameter | Type |
| ------ | ------ |
| `slot` | [`SlotTimes`](#slottimes) |
| `sameDay` | `T`[] |

#### Returns

`T` \| `undefined`

***

### endsAfterStart()

```ts
function endsAfterStart(slot): boolean;
```

False only when both times are set and the end isn't after the start.

#### Parameters

| Parameter | Type |
| ------ | ------ |
| `slot` | `Pick`\<[`SlotTimes`](#slottimes), `"start_time"` \| `"end_time"`\> |

#### Returns

`boolean`

***

### timeOf()

```ts
function timeOf(time): number | null;
```

Milliseconds after midnight, or null without a time; the seconds count too,
as the columns keep them (LE1 review).

#### Parameters

| Parameter | Type |
| ------ | ------ |
| `time` | `string` \| `Date` \| `null` \| `undefined` |

#### Returns

`number` \| `null`
