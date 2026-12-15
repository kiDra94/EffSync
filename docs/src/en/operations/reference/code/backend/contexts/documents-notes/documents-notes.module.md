---
description: "contexts/documents-notes/documents-notes.module in EffSync's backend code: its exports and their doc comments."
---

# contexts/documents-notes/documents-notes.module

## Classes

### DocumentsNotesModule

documents-notes (GOALS.md M19): uploads, access, grading of submissions
and personal notes. Notifier comes from the notifications port binding,
TaskCompletionService and TaskResubmissionService from task-management,
the account deletion registry from identity-access (all global).

#### Constructors

##### Constructor

```ts
new DocumentsNotesModule(): DocumentsNotesModule;
```

###### Returns

[`DocumentsNotesModule`](#documentsnotesmodule)
