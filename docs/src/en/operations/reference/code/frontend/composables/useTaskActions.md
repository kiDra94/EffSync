---
description: "composables/useTaskActions in EffSync's frontend code: its exports and their doc comments."
---

# composables/useTaskActions

## Functions

### useTaskActions()

```ts
function useTaskActions(props, emit): object;
```

#147 FE8: the menu of a task on the board (card) and in the list (row):
the moves to the other columns, the keyboard path of drag and drop, and
the actions of the role. T100 (M16): Erledigt only at 100 %.
`emit` receives ('move', task, status) and ('action', id, task).

#### Parameters

| Parameter | Type |
| ------ | ------ |
| `props` | `any` |
| `emit` | `any` |

#### Returns

`object`

| Name | Type |
| ------ | ------ |
| `items` | `ComputedRef`\<( \| \{ `disabled`: `boolean`; `id`: `string`; `label`: `string`; \} \| \{ `danger?`: `undefined`; `id`: `string`; `label`: `string`; \} \| \{ `danger`: `boolean`; `id`: `string`; `label`: `string`; \})[]\> |
| `select()` | (`id`) => `Promise`\<`void`\> |
