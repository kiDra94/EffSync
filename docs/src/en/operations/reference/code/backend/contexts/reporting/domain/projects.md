---
description: "contexts/reporting/domain/projects in EffSync's backend code: its exports and their doc comments."
---

# contexts/reporting/domain/projects

## Interfaces

### SubtreeCount

The tasks below a project (its subtree without the project itself).

#### Properties

| Property | Type |
| ------ | ------ |
| <a id="property-completed"></a> `completed` | `number` |
| <a id="property-total"></a> `total` | `number` |

## Functions

### projectProgress()

```ts
function projectProgress(subtree, ownProgress): number;
```

A project's progress in percent (T39, FA-34, decision Q2): the share of
completed tasks in its subtree; a project without subtasks shows its own
progress.

#### Parameters

| Parameter | Type |
| ------ | ------ |
| `subtree` | [`SubtreeCount`](#subtreecount) \| `undefined` |
| `ownProgress` | `number` \| `null` |

#### Returns

`number`
