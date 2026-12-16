---
description: "contexts/task-management/presentation/dto/create-task-member.dto in EffSync's backend code: its exports and their doc comments."
---

# contexts/task-management/presentation/dto/create-task-member.dto

## Classes

### CreateTaskMemberDto

DTO for adding a user to a task.

Example:
\{
  "user_id": 123
\}

#### Constructors

##### Constructor

```ts
new CreateTaskMemberDto(): CreateTaskMemberDto;
```

###### Returns

[`CreateTaskMemberDto`](#createtaskmemberdto)

#### Properties

| Property | Type | Description |
| ------ | ------ | ------ |
| <a id="property-user-id"></a> `user_id` | `number` | The user who becomes a member of the task. |
