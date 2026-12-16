---
description: "stores/entities/taskStore in EffSync's frontend code: its exports and their doc comments."
---

# stores/entities/taskStore

## Variables

### useTaskStore

```ts
const useTaskStore: SetupStoreDefinition<"task", {
  addTask: (task) => Promise<any>;
  changeStatus: (task_id, newStatus) => Promise<void>;
  checkAffectedParents: (changedTaskId, visited) => Promise<void>;
  createTaskWithSubtasks: (taskData, subtasks) => Promise<{
     parentTask: any;
     subtasks: any[];
  }>;
  editTask: (task_id, task) => Promise<void>;
  editTaskWithSubtasks: (task_id, taskData, subtasks) => Promise<{
     parentTask: undefined;
     subtasks: any[];
  }>;
  evaluateCompletionRule: (rule) => any;
  getSubtasks: ComputedRef<(taskId) => never[]>;
  getTaskById: (task_id) => Promise<any>;
  getTasks: () => any;
  isLogicFulfilled: (taskId) => any;
  moveDeadline: (taskId, deadlineIso) => Promise<void>;
  removeTask: (task_id) => Promise<void>;
  saveCompletionRule: (taskId, rule, autoComplete) => Promise<void>;
  tasks: Ref<never[], never[]>;
  unlockWithDeadline: (taskId, deadlineIso) => Promise<void>;
}>;
```

The tasks the user sees: load, create, change, move and delete them, and the
completion rules that complete a parent task.
