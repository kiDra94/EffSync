---
description: "contexts/task-management/application/activity-log.service in EffSync's backend code: its exports and their doc comments."
---

# contexts/task-management/application/activity-log.service

## Classes

### TaskActivityLogService

The task activity log (T32, T33). Entries are written inside the task use
case's unit of work, so a task change and its entry commit together.

#### Constructors

##### Constructor

```ts
new TaskActivityLogService(entries, tasks): TaskActivityLogService;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `entries` | [`ActivityLogRepository`](ports/activity-log.repository.md#abstract-activitylogrepository) |
| `tasks` | [`TaskRepository`](ports/task.repository.md#abstract-taskrepository) |

###### Returns

[`TaskActivityLogService`](#taskactivitylogservice)

#### Methods

##### create()

```ts
create(
   entry, 
   userId, 
   includeRelations?
): Promise<{
}>;
```

###### Parameters

| Parameter | Type | Default value |
| ------ | ------ | ------ |
| `entry` | [`NewActivityEntry`](ports/activity-log.repository.md#newactivityentry) | `undefined` |
| `userId` | `number` | `undefined` |
| `includeRelations?` | `boolean` | `true` |

###### Returns

`Promise`\<\{
\}\>

##### findAll()

```ts
findAll(filter): Promise<{
  data: (object & object)[];
  meta: {
     limit: number;
     page: number;
     total: number;
     totalPages: number;
  };
}>;
```

The admin audit log across all tasks (UC-32, decision A2): newest first,
paginated, filterable by user, action and period, and it keeps the
entries of deleted tasks (`task_id` null, decision Q8g).

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `filter` | `AuditLogFilter` |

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
