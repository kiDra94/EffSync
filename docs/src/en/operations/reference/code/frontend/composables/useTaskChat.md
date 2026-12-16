---
description: "composables/useTaskChat in EffSync's frontend code: its exports and their doc comments."
---

# composables/useTaskChat

## Functions

### useTaskChat()

```ts
function useTaskChat(): (taskId) => Promise<boolean>;
```

T29 (M21): opens a task's chat (created on the first open, with task_id
set) and shows it in the chat view; the card, the list and the detail panel
share it (#147 FE9 review). Resolves false when it couldn't be opened.

#### Returns

(`taskId`) => `Promise`\<`boolean`\>
