---
description: "contexts/task-management/presentation/dto/query-tasks.dto in EffSync's backend code: its exports and their doc comments."
---

# contexts/task-management/presentation/dto/query-tasks.dto

## Classes

### QueryTasksDto

The query of GET /api/tasks: filters, sorting and the page.

#### Constructors

##### Constructor

```ts
new QueryTasksDto(): QueryTasksDto;
```

###### Returns

[`QueryTasksDto`](#querytasksdto)

#### Properties

| Property | Type | Description |
| ------ | ------ | ------ |
| <a id="property-assigned-to"></a> `assigned_to?` | `number` | Only tasks assigned to this user. |
| <a id="property-created-by"></a> `created_by?` | `number` | Only tasks this user created. |
| <a id="property-includerelations"></a> `includeRelations?` | `boolean` | Also returns the creator, the assignee, the priority, the parent, the members, the tags and the comment and file counts. |
| <a id="property-limit"></a> `limit?` | `number` | Tasks per page, at most 100. |
| <a id="property-page"></a> `page?` | `number` | The page, from 1. |
| <a id="property-parent-task-id"></a> `parent_task_id?` | `number` | - |
| <a id="property-priority-id"></a> `priority_id?` | `number` | Only tasks with this priority. |
| <a id="property-search"></a> `search?` | `string` | Part of the title or the description; % and _ are plain characters. |
| <a id="property-sortby"></a> `sortBy?` | \| `"created_at"` \| `"updated_at"` \| `"task_id"` \| `"created_by"` \| `"parent_task_id"` \| `"title"` \| `"status"` \| `"progress"` \| `"deadline"` \| `"assigned_to"` \| `"priority_id"` | The column to sort by. |
| <a id="property-sortorder"></a> `sortOrder?` | `"asc"` \| `"desc"` | Ascending or descending. |
| <a id="property-status"></a> `status?` | `task_status` | Only tasks in this column. |
