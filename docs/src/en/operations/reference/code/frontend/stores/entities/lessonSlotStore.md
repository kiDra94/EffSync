---
description: "stores/entities/lessonSlotStore in EffSync's frontend code: its exports and their doc comments."
---

# stores/entities/lessonSlotStore

## Variables

### useLessonSlotStore

```ts
const useLessonSlotStore: SetupStoreDefinition<"lessonSlot", {
  add: (data) => Promise<any>;
  edit: (id, data) => Promise<any>;
  fetchMine: () => Promise<any>;
  remove: (id) => Promise<boolean>;
}>;
```

The lesson slots (M25, decision Q19): the user's own for the dashboard
(#147 FE7, decision K2) and the calendar (FE11, decision K7). #156 LE2: the
timetable's lesson editor writes them; a refused write is thrown on, so the
dialog shows the server's message.
