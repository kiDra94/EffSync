---
description: "stores/entities/taskCommentStore in EffSync's frontend code: its exports and their doc comments."
---

# stores/entities/taskCommentStore

## Variables

### useTaskCommentStore

```ts
const useTaskCommentStore: SetupStoreDefinition<"taskComment", {
  addComment: (taskId, content) => Promise<any>;
  addGradeRemark: (taskId, text) => Promise<any>;
  fetchComments: (taskId) => Promise<any>;
  fetchGradeRemarks: (taskId) => Promise<any>;
}>;
```

A task's comments and grading remarks (M27, decision Q19): the views keep
the lists, the store hands over the API's answers.
