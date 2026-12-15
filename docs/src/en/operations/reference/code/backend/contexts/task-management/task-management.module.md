---
description: "contexts/task-management/task-management.module in EffSync's backend code: its exports and their doc comments."
---

# contexts/task-management/task-management.module

## Classes

### TaskManagementModule

task-management (GOALS.md M15, L1 core): tasks, subtasks, completion rules,
locking, members, templates, comments, grading remarks and the activity
log, and the deadline jobs (M23). Task events go out through the shared
realtime transport (M20); Notifier, MentionMailer and DeadlineMailer come
from notifications, PermissionsService and the account deletion registry
from identity-access (all global).

#### Constructors

##### Constructor

```ts
new TaskManagementModule(): TaskManagementModule;
```

###### Returns

[`TaskManagementModule`](#taskmanagementmodule)
