---
description: "contexts/task-management/presentation/dto/condition-node.dto in EffSync's backend code: its exports and their doc comments."
---

# contexts/task-management/presentation/dto/condition-node.dto

## Classes

### ConditionNodeDto

One node of a completion rule: a leaf names a subtask, an operator combines
nodes with AND, OR, XOR or NOT.

#### Constructors

##### Constructor

```ts
new ConditionNodeDto(): ConditionNodeDto;
```

###### Returns

[`ConditionNodeDto`](#conditionnodedto)

#### Properties

| Property | Type | Description |
| ------ | ------ | ------ |
| <a id="property-operands"></a> `operands?` | [`ConditionNodeDto`](#conditionnodedto)[] | For an operator: the nodes it combines; NOT takes one, the others at least two. |
| <a id="property-operator"></a> `operator?` | `string` | For an operator: how its operands combine. |
| <a id="property-task-id"></a> `task_id?` | `string` | For a leaf: the id of the subtask whose completion counts, as a string. |
| <a id="property-type"></a> `type` | `"leaf"` \| `"operator"` | A leaf names one task, an operator combines other nodes. |
