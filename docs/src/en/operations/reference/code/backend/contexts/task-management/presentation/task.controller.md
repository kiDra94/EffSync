---
description: "contexts/task-management/presentation/task.controller in EffSync's backend code: its exports and their doc comments."
---

# contexts/task-management/presentation/task.controller

## Classes

### TaskController

The single HTTP entry point for task operations (decision Q6). The static
routes /tasks/activity and /tasks/templates come before /tasks/:id.
Check order token → role → permission (T97).

#### Constructors

##### Constructor

```ts
new TaskController(
   tasks, 
   locking, 
   activity, 
   templates, 
   members, 
   comments, 
   gradeRemarks
): TaskController;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `tasks` | [`TaskService`](../application/task.service.md#taskservice) |
| `locking` | [`TaskLockingService`](../application/task-locking.service.md#tasklockingservice) |
| `activity` | [`TaskActivityLogService`](../application/activity-log.service.md#taskactivitylogservice) |
| `templates` | [`TaskTemplatesService`](../application/task-templates.service.md#tasktemplatesservice) |
| `members` | [`TaskMembersService`](../application/task-members.service.md#taskmembersservice) |
| `comments` | [`CommentsService`](../application/comments.service.md#commentsservice) |
| `gradeRemarks` | [`GradeRemarksService`](../application/grade-remarks.service.md#graderemarksservice) |

###### Returns

[`TaskController`](#taskcontroller)

#### Methods

##### addMember()

```ts
addMember(
   id, 
   dto, 
   req
): Promise<{
  flags: number;
  joined_at: Date;
  task_id: number;
  user: MemberUserView | null;
  user_id: number;
}>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `id` | `number` |
| `dto` | [`CreateTaskMemberDto`](dto/create-task-member.dto.md#createtaskmemberdto) |
| `req` | [`AuthenticatedRequest`](../../identity-access/presentation/security/authenticated-request.md#authenticatedrequest) |

###### Returns

`Promise`\<\{
  `flags`: `number`;
  `joined_at`: `Date`;
  `task_id`: `number`;
  `user`: `MemberUserView` \| `null`;
  `user_id`: `number`;
\}\>

##### canEditTask()

```ts
canEditTask(id, req): Promise<boolean>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `id` | `number` |
| `req` | [`AuthenticatedRequest`](../../identity-access/presentation/security/authenticated-request.md#authenticatedrequest) |

###### Returns

`Promise`\<`boolean`\>

##### checkMemberPermission()

```ts
checkMemberPermission(id, req): Promise<{
  has_execute: boolean;
  has_read: boolean;
  has_write: boolean;
  permission_flags: number;
  task_id: number;
  user_id: number;
}>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `id` | `number` |
| `req` | [`AuthenticatedRequest`](../../identity-access/presentation/security/authenticated-request.md#authenticatedrequest) |

###### Returns

`Promise`\<\{
  `has_execute`: `boolean`;
  `has_read`: `boolean`;
  `has_write`: `boolean`;
  `permission_flags`: `number`;
  `task_id`: `number`;
  `user_id`: `number`;
\}\>

##### create()

```ts
create(dto, req): Promise<TaskRow>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `dto` | [`CreateTaskDto`](dto/create-task.dto.md#createtaskdto) |
| `req` | [`AuthenticatedRequest`](../../identity-access/presentation/security/authenticated-request.md#authenticatedrequest) |

###### Returns

`Promise`\<[`TaskRow`](../application/ports/task-records.md#taskrow)\>

##### createComment()

```ts
createComment(
   id, 
   dto, 
   req
): Promise<object & object>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `id` | `number` |
| `dto` | [`CommentDto`](dto/comment.dto.md#commentdto) |
| `req` | [`AuthenticatedRequest`](../../identity-access/presentation/security/authenticated-request.md#authenticatedrequest) |

###### Returns

`Promise`\<`object` & `object`\>

##### createGradeRemark()

```ts
createGradeRemark(
   id, 
   dto, 
   req
): Promise<object & object>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `id` | `number` |
| `dto` | [`GradeRemarkDto`](dto/grade-remark.dto.md#graderemarkdto) |
| `req` | [`AuthenticatedRequest`](../../identity-access/presentation/security/authenticated-request.md#authenticatedrequest) |

###### Returns

`Promise`\<`object` & `object`\>

##### createSubTask()

```ts
createSubTask(
   id, 
   dto, 
   req
): Promise<TaskRow>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `id` | `number` |
| `dto` | [`CreateTaskDto`](dto/create-task.dto.md#createtaskdto) |
| `req` | [`AuthenticatedRequest`](../../identity-access/presentation/security/authenticated-request.md#authenticatedrequest) |

###### Returns

`Promise`\<[`TaskRow`](../application/ports/task-records.md#taskrow)\>

##### createTemplate()

```ts
createTemplate(dto, req): Promise<{
}>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `dto` | [`CreateTaskTemplateDto`](dto/create-task-template.dto.md#createtasktemplatedto) |
| `req` | [`AuthenticatedRequest`](../../identity-access/presentation/security/authenticated-request.md#authenticatedrequest) |

###### Returns

`Promise`\<\{
\}\>

##### findAll()

```ts
findAll(query, req): Promise<{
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
| `query` | [`QueryTasksDto`](dto/query-tasks.dto.md#querytasksdto) |
| `req` | [`AuthenticatedRequest`](../../identity-access/presentation/security/authenticated-request.md#authenticatedrequest) |

###### Returns

`Promise`\<\{
  `data`: [`TaskRow`](../application/ports/task-records.md#taskrow)[];
  `meta`: \{
     `limit`: `number`;
     `page`: `number`;
     `total`: `number`;
     `totalPages`: `number`;
  \};
\}\>

##### findAllActivity()

```ts
findAllActivity(query): Promise<{
  data: (object & object)[];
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
| `query` | [`AuditLogQueryDto`](dto/audit-log-query.dto.md#auditlogquerydto) |

###### Returns

`Promise`\<\{
  `data`: (`object` & `object`)[];
  `meta`: \{
     `limit`: `number`;
     `page`: `number`;
     `total`: `number`;
     `totalPages`: `number`;
  \};
\}\>

##### findMembers()

```ts
findMembers(id, req): Promise<object[]>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `id` | `number` |
| `req` | [`AuthenticatedRequest`](../../identity-access/presentation/security/authenticated-request.md#authenticatedrequest) |

###### Returns

`Promise`\<`object`[]\>

##### findOne()

```ts
findOne(id, req): Promise<{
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

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `id` | `number` |
| `req` | [`AuthenticatedRequest`](../../identity-access/presentation/security/authenticated-request.md#authenticatedrequest) |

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

##### findTemplate()

```ts
findTemplate(templateId, req): Promise<{
}>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `templateId` | `number` |
| `req` | [`AuthenticatedRequest`](../../identity-access/presentation/security/authenticated-request.md#authenticatedrequest) |

###### Returns

`Promise`\<\{
\}\>

##### findTemplates()

```ts
findTemplates(req): Promise<object[]>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `req` | [`AuthenticatedRequest`](../../identity-access/presentation/security/authenticated-request.md#authenticatedrequest) |

###### Returns

`Promise`\<`object`[]\>

##### findTree()

```ts
findTree(id): Promise<
  | TaskTreeNode<TaskRow>
| undefined>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `id` | `number` |

###### Returns

`Promise`\<
  \| `TaskTreeNode`\<[`TaskRow`](../application/ports/task-records.md#taskrow)\>
  \| `undefined`\>

##### getActivity()

```ts
getActivity(id): Promise<object[]>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `id` | `number` |

###### Returns

`Promise`\<`object`[]\>

##### getComments()

```ts
getComments(id): Promise<(object & object)[]>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `id` | `number` |

###### Returns

`Promise`\<(`object` & `object`)[]\>

##### getGradeRemarks()

```ts
getGradeRemarks(id, req): Promise<(object & object)[]>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `id` | `number` |
| `req` | [`AuthenticatedRequest`](../../identity-access/presentation/security/authenticated-request.md#authenticatedrequest) |

###### Returns

`Promise`\<(`object` & `object`)[]\>

##### getSubtasks()

```ts
getSubtasks(id): Promise<TaskRow[]>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `id` | `number` |

###### Returns

`Promise`\<[`TaskRow`](../application/ports/task-records.md#taskrow)[]\>

##### lockTask()

```ts
lockTask(
   id, 
   body, 
   req
): Promise<void>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `id` | `number` |
| `body` | \{ `reason?`: `string`; \} |
| `body.reason?` | `string` |
| `req` | [`AuthenticatedRequest`](../../identity-access/presentation/security/authenticated-request.md#authenticatedrequest) |

###### Returns

`Promise`\<`void`\>

##### remove()

```ts
remove(id, req): Promise<{
  message: string;
  task_id: number;
}>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `id` | `number` |
| `req` | [`AuthenticatedRequest`](../../identity-access/presentation/security/authenticated-request.md#authenticatedrequest) |

###### Returns

`Promise`\<\{
  `message`: `string`;
  `task_id`: `number`;
\}\>

##### removeComment()

```ts
removeComment(
   id, 
   commentId, 
   req
): Promise<void>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `id` | `number` |
| `commentId` | `number` |
| `req` | [`AuthenticatedRequest`](../../identity-access/presentation/security/authenticated-request.md#authenticatedrequest) |

###### Returns

`Promise`\<`void`\>

##### removeMember()

```ts
removeMember(
   id, 
   userId, 
   req
): Promise<void>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `id` | `number` |
| `userId` | `number` |
| `req` | [`AuthenticatedRequest`](../../identity-access/presentation/security/authenticated-request.md#authenticatedrequest) |

###### Returns

`Promise`\<`void`\>

##### removeTemplate()

```ts
removeTemplate(templateId, req): Promise<{
  message: string;
  template_id: number;
}>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `templateId` | `number` |
| `req` | [`AuthenticatedRequest`](../../identity-access/presentation/security/authenticated-request.md#authenticatedrequest) |

###### Returns

`Promise`\<\{
  `message`: `string`;
  `template_id`: `number`;
\}\>

##### setMemberFlags()

```ts
setMemberFlags(
   id, 
   userId, 
   dto, 
   req
): Promise<{
}>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `id` | `number` |
| `userId` | `number` |
| `dto` | [`SetTaskMemberFlagsDto`](dto/set-task-member-flags.dto.md#settaskmemberflagsdto) |
| `req` | [`AuthenticatedRequest`](../../identity-access/presentation/security/authenticated-request.md#authenticatedrequest) |

###### Returns

`Promise`\<\{
\}\>

##### unlockTask()

```ts
unlockTask(id, req): Promise<void>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `id` | `number` |
| `req` | [`AuthenticatedRequest`](../../identity-access/presentation/security/authenticated-request.md#authenticatedrequest) |

###### Returns

`Promise`\<`void`\>

##### update()

```ts
update(
   id, 
   dto, 
   req
): Promise<object & object>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `id` | `number` |
| `dto` | [`UpdateTaskDto`](dto/update-task.dto.md#updatetaskdto) |
| `req` | [`AuthenticatedRequest`](../../identity-access/presentation/security/authenticated-request.md#authenticatedrequest) |

###### Returns

`Promise`\<`object` & `object`\>

##### updateComment()

```ts
updateComment(
   id, 
   commentId, 
   dto, 
   req
): Promise<object & object>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `id` | `number` |
| `commentId` | `number` |
| `dto` | [`CommentDto`](dto/comment.dto.md#commentdto) |
| `req` | [`AuthenticatedRequest`](../../identity-access/presentation/security/authenticated-request.md#authenticatedrequest) |

###### Returns

`Promise`\<`object` & `object`\>

##### updateDeadlineAndUnlock()

```ts
updateDeadlineAndUnlock(
   id, 
   body, 
   req
): Promise<object & object>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `id` | `number` |
| `body` | \{ `deadline?`: `string` \| `Date`; \} |
| `body.deadline?` | `string` \| `Date` |
| `req` | [`AuthenticatedRequest`](../../identity-access/presentation/security/authenticated-request.md#authenticatedrequest) |

###### Returns

`Promise`\<`object` & `object`\>

##### updateTemplate()

```ts
updateTemplate(
   templateId, 
   dto, 
   req
): Promise<{
}>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `templateId` | `number` |
| `dto` | [`UpdateTaskTemplateDto`](dto/update-task-template.dto.md#updatetasktemplatedto) |
| `req` | [`AuthenticatedRequest`](../../identity-access/presentation/security/authenticated-request.md#authenticatedrequest) |

###### Returns

`Promise`\<\{
\}\>
