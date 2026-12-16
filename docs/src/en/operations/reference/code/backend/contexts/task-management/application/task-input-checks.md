---
description: "contexts/task-management/application/task-input-checks in EffSync's backend code: its exports and their doc comments."
---

# contexts/task-management/application/task-input-checks

## Functions

### assertNotGhostAssignee()

```ts
function assertNotGhostAssignee(assignedTo): void;
```

The ghost user (M14) is no real person and can't be assigned (M16).

#### Parameters

| Parameter | Type |
| ------ | ------ |
| `assignedTo` | `number` \| `null` \| `undefined` |

#### Returns

`void`

***

### validTags()

```ts
function validTags(names): string[];
```

The stored tag names (T59); the column holds 50 characters after normalizing.

#### Parameters

| Parameter | Type |
| ------ | ------ |
| `names` | `string`[] |

#### Returns

`string`[]
