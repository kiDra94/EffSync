---
description: "contexts/task-management/application/ports/task-records in EffSync's backend code: its exports and their doc comments."
---

# contexts/task-management/application/ports/task-records

## Interfaces

### TaskListFilter

Filters of GET /tasks (QueryTasksDto without the paging).

#### Extended by

- [`TaskQuery`](../task-inputs.md#taskquery)

#### Properties

| Property | Type |
| ------ | ------ |
| <a id="property-assigned-to"></a> `assigned_to?` | `number` |
| <a id="property-created-by"></a> `created_by?` | `number` |
| <a id="property-parent-task-id"></a> `parent_task_id?` | `number` |
| <a id="property-priority-id"></a> `priority_id?` | `number` |
| <a id="property-search"></a> `search?` | `string` |
| <a id="property-status"></a> `status?` | `task_status` \| `null` |

***

### TaskPageRequest

One page of GET /api/tasks: relations, sorting, offset and size.

#### Properties

| Property | Type |
| ------ | ------ |
| <a id="property-includerelations"></a> `includeRelations` | `boolean` |
| <a id="property-skip"></a> `skip` | `number` |
| <a id="property-sortby"></a> `sortBy` | \| `"created_at"` \| `"updated_at"` \| `"task_id"` \| `"created_by"` \| `"parent_task_id"` \| `"title"` \| `"status"` \| `"progress"` \| `"deadline"` \| `"assigned_to"` \| `"priority_id"` |
| <a id="property-sortorder"></a> `sortOrder` | `"asc"` \| `"desc"` |
| <a id="property-take"></a> `take` | `number` |

## Type Aliases

### NewTask

```ts
type NewTask = Prisma.tasksUncheckedCreateInput;
```

A new task's columns.

***

### ParentLinkRecord

```ts
type ParentLinkRecord = object;
```

A task and its parent, to walk up to the root.

#### Properties

##### parent\_task\_id

```ts
parent_task_id: number | null;
```

##### task\_id

```ts
task_id: number;
```

***

### ParticipantProfile

```ts
type ParticipantProfile = Prisma.usersGetPayload<{
  select: {
     students: {
        select: {
           student_id: true;
        };
     };
     user_id: true;
     user_roles: {
        select: {
           roles: {
              select: {
                 name: true;
              };
           };
        };
     };
  };
}>;
```

A member's profile: whether they are a student, and their roles.

***

### StudentSubmission

```ts
type StudentSubmission = Prisma.documentsGetPayload<{
  select: {
     document_id: true;
     feedback: true;
     grade: true;
     graded_at: true;
  };
}>;
```

A student's submission for a task and its grade.

***

### TaskChanges

```ts
type TaskChanges = Prisma.tasksUncheckedUpdateInput;
```

The columns an update changes.

***

### TaskCompletionSnapshot

```ts
type TaskCompletionSnapshot = Pick<TaskRecord, "task_id" | "status" | "created_by" | "assigned_to">;
```

What deciding a completion needs: the status and the people.

***

### TaskRecord

```ts
type TaskRecord = Prisma.tasksGetPayload<object>;
```

A task's row.

***

### TaskRow

```ts
type TaskRow = TaskRecord & Partial<Omit<TaskWithRelations, keyof TaskRecord>>;
```

A task read with or without its relations (`includeRelations`).

***

### TaskSortKey

```ts
type TaskSortKey = typeof TASK_SORT_KEYS[number];
```

A column GET /api/tasks sorts by.

***

### TaskWithRelations

```ts
type TaskWithRelations = Prisma.tasksGetPayload<{
  include: TaskRelations;
}>;
```

A task with its creator, assignee, priority, parent, members, tags and
counts.

## Variables

### TASK\_SORT\_KEYS

```ts
const TASK_SORT_KEYS: readonly ["task_id", "title", "status", "progress", "deadline", "priority_id", "assigned_to", "created_by", "parent_task_id", "created_at", "updated_at"];
```

The task columns GET /tasks sorts by; anything else is a 400 (M37).
