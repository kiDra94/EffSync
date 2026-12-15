---
description: "contexts/task-management/presentation/task-visibility.guard in EffSync's backend code: its exports and their doc comments."
---

# contexts/task-management/presentation/task-visibility.guard

## Classes

### TaskVisibilityGuard

Applies the visible set (decision B3, M17) to every /tasks/:id… route in
one place, reads and writes alike, so a new route can't forget it. A task
the requester can't see answers 404, like a missing one. Runs after the
JWT, role and permission guards.

#### Implements

- `CanActivate`

#### Constructors

##### Constructor

```ts
new TaskVisibilityGuard(visibility): TaskVisibilityGuard;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `visibility` | [`TaskVisibilityService`](../application/task-visibility.service.md#taskvisibilityservice) |

###### Returns

[`TaskVisibilityGuard`](#taskvisibilityguard)

#### Methods

##### canActivate()

```ts
canActivate(context): Promise<boolean>;
```

###### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `context` | `ExecutionContext` | Current execution context. Provides access to details about the current request pipeline. |

###### Returns

`Promise`\<`boolean`\>

Value indicating whether or not the current request is allowed to
proceed.

###### Implementation of

`CanActivate.canActivate`
