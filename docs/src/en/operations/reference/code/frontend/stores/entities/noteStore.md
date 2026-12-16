---
description: "stores/entities/noteStore in EffSync's frontend code: its exports and their doc comments."
---

# stores/entities/noteStore

## Variables

### useNoteStore

```ts
const useNoteStore: SetupStoreDefinition<"note", {
  addNote: (noteData) => Promise<void>;
  editNote: (note_id, noteData) => Promise<void>;
  getNotes: () => Promise<void>;
  notes: Ref<never[], never[]>;
  removeNote: (note_id) => Promise<void>;
  shareNoteWithUser: (note_id, user_id) => Promise<void>;
  updateNote: (note_id, noteData) => Promise<any>;
}>;
```

The user's notes: load, create, change, delete and share them.
