---
description: "shared/infrastructure/prisma/task-scope.sql in EffSync's backend code: its exports and their doc comments."
---

# shared/infrastructure/prisma/task-scope.sql

## Functions

### taskScopeSql()

```ts
function taskScopeSql(scope): object;
```

The scope as SQL, for the task list (task-management) and the dashboard
metrics (reporting), so the visible set stays inside the database instead
of travelling to Node and back as thousands of ids (M37). `cte` goes into
`WITH RECURSIVE` (or is empty), `where` filters the tasks aliased `t`.

The same rule for one task, upwards from it, is
PrismaTaskRepository.isVisibleTo (TaskVisibilityGuard): change both
together; task-visibility.e2e-spec.ts checks the list and the detail.

#### Parameters

| Parameter | Type |
| ------ | ------ |
| `scope` | [`TaskScope`](../../application/task-scope.md#taskscope) |

#### Returns

`object`

| Name | Type |
| ------ | ------ |
| `cte` | `Sql` \| `null` |
| `where` | `Sql` |

***

### withRecursive()

```ts
function withRecursive(...ctes): Sql;
```

`WITH RECURSIVE <ctes>` for the given CTEs that exist, or nothing.

#### Parameters

| Parameter | Type |
| ------ | ------ |
| ...`ctes` | (`Sql` \| `null`)[] |

#### Returns

`Sql`
