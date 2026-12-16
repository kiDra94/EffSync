---
description: "contexts/task-management/domain/completion-rule in EffSync's backend code: its exports and their doc comments."
---

# contexts/task-management/domain/completion-rule

## Type Aliases

### ConditionNode

```ts
type ConditionNode = LeafNode | OperatorNode;
```

A completion rule: a leaf (one subtask) or an operator over other nodes.

## Functions

### evaluateCondition()

```ts
function evaluateCondition(node, completedTaskIds): boolean;
```

Whether the rule holds for the set of completed subtask ids.

#### Parameters

| Parameter | Type |
| ------ | ------ |
| `node` | [`ConditionNode`](#conditionnode) |
| `completedTaskIds` | `Set`\<`string`\> |

#### Returns

`boolean`

***

### ruleContainsTask()

```ts
function ruleContainsTask(rule, taskId): boolean;
```

Whether the rule refers to the task anywhere in its tree.

#### Parameters

| Parameter | Type |
| ------ | ------ |
| `rule` | [`ConditionNode`](#conditionnode) \| `null` \| `undefined` |
| `taskId` | `string` |

#### Returns

`boolean`
