---
description: "composables/useBoardDragDrop in EffSync's frontend code: its exports and their doc comments."
---

# composables/useBoardDragDrop

## Functions

### useBoardDragDrop()

```ts
function useBoardDragDrop(__namedParameters): object;
```

#147 FE8: drag and drop of task cards between the board's columns with
pointer events. The mouse drags the whole card; a finger only the card's
grip handle (touch-action: none there), so a finger elsewhere scrolls the
page (FE8 review). The column under the pointer is the element with
`data-status`; Escape cancels; near the edges the board scrolls sideways
and the page (pageScroller) up and down. A drop on another column calls
onMove(task, status). The keyboard path is the card's status menu.

#### Parameters

| Parameter | Type |
| ------ | ------ |
| `__namedParameters` | \{ `canDrag?`: () => `boolean`; `hitTest?`: (`x`, `y`) => `Element` \| `null`; `onMove`: `any`; `pageScroller?`: () => `null`; `scroller`: `any`; \} |
| `__namedParameters.canDrag?` | () => `boolean` |
| `__namedParameters.hitTest?` | (`x`, `y`) => `Element` \| `null` |
| `__namedParameters.onMove` | `any` |
| `__namedParameters.pageScroller?` | () => `null` |
| `__namedParameters.scroller` | `any` |

#### Returns

`object`

| Name | Type |
| ------ | ------ |
| `cancel()` | () => `void` |
| `dragging` | `Ref`\<`null`, `null`\> |
| `offset` | `Ref`\<\{ `x`: `number`; `y`: `number`; \}, \| \{ `x`: `number`; `y`: `number`; \} \| \{ `x`: `number`; `y`: `number`; \}\> |
| `onPointerDown()` | (`event`, `task`, `__namedParameters`) => `void` |
| `over` | `Ref`\<`null`, `null`\> |
