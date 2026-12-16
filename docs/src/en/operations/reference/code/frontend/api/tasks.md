---
description: "api/tasks in EffSync's frontend code: its exports and their doc comments."
---

# api/tasks

## Functions

### createTask()

```ts
function createTask(taskData): Promise<any>;
```

Creates a task; fields the API doesn't take are left out.

#### Parameters

| Parameter | Type |
| ------ | ------ |
| `taskData` | `any` |

#### Returns

`Promise`\<`any`\>

***

### deleteTask()

```ts
function deleteTask(task_id): Promise<any>;
```

Deletes a task without subtasks.

#### Parameters

| Parameter | Type |
| ------ | ------ |
| `task_id` | `any` |

#### Returns

`Promise`\<`any`\>

***

### fetchTaskById()

```ts
function fetchTaskById(task_id): Promise<any>;
```

One task.

#### Parameters

| Parameter | Type |
| ------ | ------ |
| `task_id` | `any` |

#### Returns

`Promise`\<`any`\>

***

### fetchTasks()

```ts
function fetchTasks(): Promise<any[]>;
```

All tasks the user sees, read page by page.

#### Returns

`Promise`\<`any`[]\>

***

### patchTask()

```ts
function patchTask(task_id, attributes): Promise<any>;
```

Changes a few fields of a task.

#### Parameters

| Parameter | Type |
| ------ | ------ |
| `task_id` | `any` |
| `attributes` | `any` |

#### Returns

`Promise`\<`any`\>

***

### updateCompletionRule()

```ts
function updateCompletionRule(
   task_id, 
   completionRule, 
   autoComplete
): Promise<any>;
```

Sets the task's completion rule and whether it completes itself.

#### Parameters

| Parameter | Type |
| ------ | ------ |
| `task_id` | `any` |
| `completionRule` | `any` |
| `autoComplete` | `any` |

#### Returns

`Promise`\<`any`\>

***

### updateDeadlineAndUnlock()

```ts
function updateDeadlineAndUnlock(task_id, newDeadline): Promise<any>;
```

Gives a locked task a new deadline and unlocks it.

#### Parameters

| Parameter | Type |
| ------ | ------ |
| `task_id` | `any` |
| `newDeadline` | `any` |

#### Returns

`Promise`\<`any`\>

***

### updateTask()

```ts
function updateTask(task_id, taskData): Promise<any>;
```

Changes a task; fields the API doesn't take are left out.

#### Parameters

| Parameter | Type |
| ------ | ------ |
| `task_id` | `any` |
| `taskData` | `any` |

#### Returns

`Promise`\<`any`\>
