---
description: "composables/useCalendarDragDrop in EffSync's frontend code: its exports and their doc comments."
---

# composables/useCalendarDragDrop

## Functions

### useCalendarDragDrop()

```ts
function useCalendarDragDrop(__namedParameters): object;
```

The calendar's drag-and-drop (M28, out of CalendarView): a task is dragged
from its day onto another day, or onto the day view's arrows (a day earlier
or later). `onMove(taskId, sourceDateKey, targetDateKey)` does the move.

#### Parameters

| Parameter | Type |
| ------ | ------ |
| `__namedParameters` | \{ `onMove`: `any`; \} |
| `__namedParameters.onMove` | `any` |

#### Returns

`object`

| Name | Type |
| ------ | ------ |
| `draggedTask` | `Ref`\<`null`, `null`\> |
| `dragOverDate` | `Ref`\<`null`, `null`\> |
| `dragOverRelativeTarget` | `Ref`\<`null`, `null`\> |
| `dropOnDate()` | (`dateKey`) => `Promise`\<`void`\> |
| `dropOnRelative()` | (`offsetDays`) => `Promise`\<`void`\> \| `undefined` |
| `end()` | () => `void` |
| `leaveDate()` | (`dateKey`) => `void` |
| `leaveRelative()` | (`offsetDays`) => `void` |
| `overDate()` | (`dateKey`) => `void` |
| `overRelative()` | (`offsetDays`) => `void` |
| `start()` | (`taskLike`, `sourceDateKey`, `dragEvent`) => `void` |
