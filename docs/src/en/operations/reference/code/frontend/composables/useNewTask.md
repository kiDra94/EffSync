---
description: "composables/useNewTask in EffSync's frontend code: its exports and their doc comments."
---

# composables/useNewTask

## Functions

### useNewTask()

```ts
function useNewTask(): () => Promise<void | NavigationFailure | undefined>;
```

#147 FE5: "Neue Aufgabe" from anywhere (P1, UC-10): the task list opens
the empty task form for /tasks?new=1.

#### Returns

() => `Promise`\<`void` \| `NavigationFailure` \| `undefined`\>
