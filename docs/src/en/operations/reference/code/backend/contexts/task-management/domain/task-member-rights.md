---
description: "contexts/task-management/domain/task-member-rights in EffSync's backend code: its exports and their doc comments."
---

# contexts/task-management/domain/task-member-rights

## Type Aliases

### TaskEditAccess

```ts
type TaskEditAccess = "full" | "write" | "progress" | "none";
```

How far a user may change a task (#174 SR5, decision S1):
- `full`: every field; Admin/Superuser and the creator of the task or of
  a task above it (who has every flag, effectiveTaskFlags);
- `write`: a member row with WRITE on the task or above; every field but
  the deadline, the assignee and the parent;
- `progress`: the assignee or a member without WRITE; only the status and
  the progress (the assignee's READ+WRITE is for the members, not this);
- `none`: anyone else.

## Variables

### TaskFlags

```ts
const TaskFlags: object;
```

Task-level member rights (T99, `07_…:29-31`, decision I4, M38): each
membership carries READ/WRITE/EXECUTE. READ lists the members, WRITE adds
and removes them, EXECUTE changes their flags. A new member gets READ:
the default of `task_members.flags`, which the migration also gave the
existing memberships.

#### Type Declaration

| Name | Type | Default value |
| ------ | ------ | ------ |
| <a id="property-execute"></a> `EXECUTE` | `1` | `1` |
| <a id="property-read"></a> `READ` | `4` | `4` |
| <a id="property-rwx"></a> `RWX` | `7` | `7` |
| <a id="property-write"></a> `WRITE` | `2` | `2` |

## Functions

### effectiveTaskFlags()

```ts
function effectiveTaskFlags(access): number;
```

A user's flags on a task, combined over the task and every task above it
(`chain`, the task first): Admin/Superuser and a creator have every flag,
an assignee READ+WRITE, an explicit member their row's flags, anyone else
none.

#### Parameters

| Parameter | Type |
| ------ | ------ |
| `access` | \{ `chain`: `TaskAccess`[]; `privileged`: `boolean`; `userId`: `number`; \} |
| `access.chain` | `TaskAccess`[] |
| `access.privileged` | `boolean` |
| `access.userId` | `number` |

#### Returns

`number`

***

### fieldsBeyondAccess()

```ts
function fieldsBeyondAccess(access, changed): string[];
```

The changed fields the access doesn't allow, empty when it may (S1).

#### Parameters

| Parameter | Type |
| ------ | ------ |
| `access` | [`TaskEditAccess`](#taskeditaccess) |
| `changed` | `string`[] |

#### Returns

`string`[]

***

### taskEditAccess()

```ts
function taskEditAccess(access): TaskEditAccess;
```

How far the user may change the task, from the task and the tasks above it
(the chain) and whether the user is an administrator.

#### Parameters

| Parameter | Type |
| ------ | ------ |
| `access` | \{ `chain`: `TaskAccess`[]; `privileged`: `boolean`; `userId`: `number`; \} |
| `access.chain` | `TaskAccess`[] |
| `access.privileged` | `boolean` |
| `access.userId` | `number` |

#### Returns

[`TaskEditAccess`](#taskeditaccess)
