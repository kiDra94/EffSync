---
description: "contexts/reporting/domain/trends in EffSync's backend code: its exports and their doc comments."
---

# contexts/reporting/domain/trends

## Interfaces

### TrendSeries

Created and completed tasks per week or month, with the labels of the chart's
axis.

#### Properties

| Property | Type |
| ------ | ------ |
| <a id="property-completed"></a> `completed` | `number`[] |
| <a id="property-created"></a> `created` | `number`[] |
| <a id="property-labels"></a> `labels` | `string`[] |
| <a id="property-period"></a> `period` | [`TrendPeriod`](#trendperiod) |

## Type Aliases

### TrendPeriod

```ts
type TrendPeriod = "week" | "month";
```

A trend period (T37, FA-33).

## Functions

### periodStarts()

```ts
function periodStarts(
   period, 
   count, 
   now
): Date[];
```

The starts of the last `count` periods up to the current one, oldest first.

#### Parameters

| Parameter | Type |
| ------ | ------ |
| `period` | [`TrendPeriod`](#trendperiod) |
| `count` | `number` |
| `now` | `Date` |

#### Returns

`Date`[]

***

### trendSeries()

```ts
function trendSeries(
   rows, 
   period, 
   count, 
   now
): TrendSeries;
```

Created and completed tasks per period of the window.

#### Parameters

| Parameter | Type |
| ------ | ------ |
| `rows` | `TrendRow`[] |
| `period` | [`TrendPeriod`](#trendperiod) |
| `count` | `number` |
| `now` | `Date` |

#### Returns

[`TrendSeries`](#trendseries)
