---
description: "composables/useTaskFilters in EffSync's frontend code: its exports and their doc comments."
---

# composables/useTaskFilters

## Functions

### tagNames()

```ts
function tagNames(tasks): any[];
```

#147 FE8: every tag name of the tasks, sorted, once each (the toolbar's Tags).

#### Parameters

| Parameter | Type |
| ------ | ------ |
| `tasks` | `any` |

#### Returns

`any`[]

***

### useTaskFilters()

```ts
function useTaskFilters(
   tasks, 
   searchQuery, 
   filterStatus, 
   sortBy, 
   options?
): object;
```

The board's and the list's filters: search, status, priority, due date, own
tasks and tag, then the sort order.

#### Parameters

| Parameter | Type |
| ------ | ------ |
| `tasks` | `any` |
| `searchQuery` | `any` |
| `filterStatus` | `any` |
| `sortBy` | `any` |
| `options?` | \{ \} |

#### Returns

`object`

| Name | Type | Default value |
| ------ | ------ | ------ |
| `filteredAndSorted` | `ComputedRef`\<`any`[]\> | `sortedTasks` |
| `filteredTasks` | `ComputedRef`\<`any`\> | - |
| `searchedTasks` | `ComputedRef`\<`any`\> | - |
| `sortedTasks` | `ComputedRef`\<`any`[]\> | - |
