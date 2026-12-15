---
description: "api/taskMembers in EffSync's frontend code: its exports and their doc comments."
---

# api/taskMembers

## Variables

### taskMembersApi

```ts
const taskMembersApi: object;
```

Task-Members API Service

Manages task memberships with permission checks
and timeout handling.

#### Type Declaration

| Name | Type | Description |
| ------ | ------ | ------ |
| `addTaskMember()` | (`taskId`, `data`) => `Promise`\<`AxiosResponse`\<`any`, `any`, \{ \}, `any`\>\> | Adds a user to a task POST /tasks/:taskId/members Body: \{ user_id: number \} |
| `checkPermission()` | (`taskId`) => `Promise`\<`AxiosResponse`\<`any`, `any`, \{ \}, `any`\>\> | Checks the current user's permissions on a task GET /tasks/:taskId/members/check-permission Response: \{ "task_id": number, "user_id": number, "has_read": boolean, "has_write": boolean, "has_execute": boolean, "permission_flags": number \} |
| `getTaskMembers()` | (`taskId`) => `Promise`\<`AxiosResponse`\<`any`, `any`, \{ \}, `any`\>\> | Returns all members of a task GET /tasks/:taskId/members |
| `removeTaskMember()` | (`taskId`, `userId`) => `Promise`\<`AxiosResponse`\<`any`, `any`, \{ \}, `any`\>\> | Removes a user from a task DELETE /tasks/:taskId/members/:userId |
| `setMemberFlags()` | ( `taskId`, `userId`, `flags` ) => `Promise`\<`AxiosResponse`\<`any`, \{ `flags`: `any`; \}, \{ \}, `any`\>\> | Sets a member's rights on the task (T99, decision I4, M38) PATCH /tasks/:taskId/members/:userId Body: \{ flags: number \} (4 = READ, 2 = WRITE, 1 = EXECUTE) |
