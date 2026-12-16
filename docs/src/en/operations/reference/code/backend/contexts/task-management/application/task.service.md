---
description: "contexts/task-management/application/task.service in EffSync's backend code: its exports and their doc comments."
---

# contexts/task-management/application/task.service

## Classes

### TaskService

The task use cases (L1, `11_…:29-31`). Every write runs in one unit of
work: the task change and its activity-log entry commit together or not at
all (T32).

#### Constructors

##### Constructor

```ts
new TaskService(
   tasks, 
   activityLog, 
   activityEntries, 
   comments, 
   completion, 
   permissionsService, 
   unitOfWork, 
   notifications, 
   visibility, 
   templates, 
   members
): TaskService;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `tasks` | [`TaskRepository`](ports/task.repository.md#abstract-taskrepository) |
| `activityLog` | [`TaskActivityLogService`](activity-log.service.md#taskactivitylogservice) |
| `activityEntries` | [`ActivityLogRepository`](ports/activity-log.repository.md#abstract-activitylogrepository) |
| `comments` | [`CommentRepository`](ports/comment.repository.md#abstract-commentrepository) |
| `completion` | [`TaskCompletionService`](task-completion.service.md#taskcompletionservice) |
| `permissionsService` | [`PermissionsService`](../../identity-access/application/permissions.service.md#permissionsservice) |
| `unitOfWork` | [`UnitOfWork`](../../../shared/application/unit-of-work.md#abstract-unitofwork) |
| `notifications` | [`TaskNotificationsService`](task-notifications.service.md#tasknotificationsservice) |
| `visibility` | [`TaskVisibilityService`](task-visibility.service.md#taskvisibilityservice) |
| `templates` | [`TaskTemplatesService`](task-templates.service.md#tasktemplatesservice) |
| `members` | [`TaskMembersService`](task-members.service.md#taskmembersservice) |

###### Returns

[`TaskService`](#taskservice)

#### Methods

##### changeTaskParent()

```ts
changeTaskParent(taskId, newParentId): Promise<object & object>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `taskId` | `number` |
| `newParentId` | `number` \| `null` |

###### Returns

`Promise`\<`object` & `object`\>

##### create()

```ts
create(input, userId): Promise<TaskRow>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `input` | [`CreateTaskInput`](task-inputs.md#createtaskinput) |
| `userId` | `number` |

###### Returns

`Promise`\<[`TaskRow`](ports/task-records.md#taskrow)\>

##### createSubTask()

```ts
createSubTask(
   parentTaskID, 
   input, 
   userId
): Promise<TaskRow>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `parentTaskID` | `number` |
| `input` | [`CreateTaskInput`](task-inputs.md#createtaskinput) |
| `userId` | `number` |

###### Returns

`Promise`\<[`TaskRow`](ports/task-records.md#taskrow)\>

##### findAll()

```ts
findAll(query, userId?): Promise<{
  data: TaskRow[];
  meta: {
     limit: number;
     page: number;
     total: number;
     totalPages: number;
  };
}>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `query` | [`TaskQuery`](task-inputs.md#taskquery) |
| `userId?` | `number` |

###### Returns

`Promise`\<\{
  `data`: [`TaskRow`](ports/task-records.md#taskrow)[];
  `meta`: \{
     `limit`: `number`;
     `page`: `number`;
     `total`: `number`;
     `totalPages`: `number`;
  \};
\}\>

##### findeOneWithSubtasks()

```ts
findeOneWithSubtasks(taskId, includeRelations?): Promise<
  | TaskTreeNode<TaskRow>
| undefined>;
```

###### Parameters

| Parameter | Type | Default value |
| ------ | ------ | ------ |
| `taskId` | `number` | `undefined` |
| `includeRelations?` | `boolean` | `true` |

###### Returns

`Promise`\<
  \| `TaskTreeNode`\<[`TaskRow`](ports/task-records.md#taskrow)\>
  \| `undefined`\>

##### findOne()

```ts
findOne(taskId, includeRelations?): Promise<TaskRow>;
```

One task; TaskVisibilityGuard has checked the requester's visible set (M17).

###### Parameters

| Parameter | Type | Default value |
| ------ | ------ | ------ |
| `taskId` | `number` | `undefined` |
| `includeRelations?` | `boolean` | `true` |

###### Returns

`Promise`\<[`TaskRow`](ports/task-records.md#taskrow)\>

##### findOneForStudent()

```ts
findOneForStudent(
   taskId, 
   userId, 
   includeRelations?
): Promise<{
  is_student_submission_locked: boolean;
  priorities?:   | {
   }
     | null;
  student_submission_status: {
     has_graded_submission: boolean;
     has_submitted: boolean;
     latest_grade: string | null;
     submission_count: number;
  };
  task_members?: object[];
  task_tags?: object[];
  tasks?:   | {
     task_id: number;
     title: string | null;
   }
     | null;
  users_tasks_assigned_toTousers?:   | {
     firstname: string;
     lastname: string;
     user_id: number;
   }
     | null;
  users_tasks_created_byTousers?: {
     firstname: string;
     lastname: string;
     user_id: number;
  };
}>;
```

A task for one student, with whether their submission was graded
(feature #27): the task is locked for THIS student only.

###### Parameters

| Parameter | Type | Default value |
| ------ | ------ | ------ |
| `taskId` | `number` | `undefined` |
| `userId` | `number` | `undefined` |
| `includeRelations?` | `boolean` | `true` |

###### Returns

`Promise`\<\{
  `is_student_submission_locked`: `boolean`;
  `priorities?`:   \| \{
   \}
     \| `null`;
  `student_submission_status`: \{
     `has_graded_submission`: `boolean`;
     `has_submitted`: `boolean`;
     `latest_grade`: `string` \| `null`;
     `submission_count`: `number`;
  \};
  `task_members?`: `object`[];
  `task_tags?`: `object`[];
  `tasks?`:   \| \{
     `task_id`: `number`;
     `title`: `string` \| `null`;
   \}
     \| `null`;
  `users_tasks_assigned_toTousers?`:   \| \{
     `firstname`: `string`;
     `lastname`: `string`;
     `user_id`: `number`;
   \}
     \| `null`;
  `users_tasks_created_byTousers?`: \{
     `firstname`: `string`;
     `lastname`: `string`;
     `user_id`: `number`;
  \};
\}\>

##### getActivityLog()

```ts
getActivityLog(taskId, includeRelations?): Promise<object[]>;
```

###### Parameters

| Parameter | Type | Default value |
| ------ | ------ | ------ |
| `taskId` | `number` | `undefined` |
| `includeRelations?` | `boolean` | `true` |

###### Returns

`Promise`\<`object`[]\>

##### getComments()

```ts
getComments(taskId): Promise<(object & object)[]>;
```

The discussion comments, oldest first (decision Q16: `comments`).

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `taskId` | `number` |

###### Returns

`Promise`\<(`object` & `object`)[]\>

##### getSubtasksOfTask()

```ts
getSubtasksOfTask(parentID, includeRelations?): Promise<TaskRow[]>;
```

###### Parameters

| Parameter | Type | Default value |
| ------ | ------ | ------ |
| `parentID` | `number` | `undefined` |
| `includeRelations?` | `boolean` | `true` |

###### Returns

`Promise`\<[`TaskRow`](ports/task-records.md#taskrow)[]\>

##### remove()

```ts
remove(taskId, requesterId?): Promise<{
  message: string;
  task_id: number;
}>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `taskId` | `number` |
| `requesterId?` | `number` |

###### Returns

`Promise`\<\{
  `message`: `string`;
  `task_id`: `number`;
\}\>

##### update()

```ts
update(
   taskId, 
   input, 
   userId?
): Promise<object & object>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `taskId` | `number` |
| `input` | [`UpdateTaskInput`](task-inputs.md#updatetaskinput) |
| `userId?` | `number` |

###### Returns

`Promise`\<`object` & `object`\>
