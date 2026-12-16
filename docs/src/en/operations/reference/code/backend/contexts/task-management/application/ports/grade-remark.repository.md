---
description: "contexts/task-management/application/ports/grade-remark.repository in EffSync's backend code: its exports and their doc comments."
---

# contexts/task-management/application/ports/grade-remark.repository

## Classes

### `abstract` GradeRemarkRepository

Teachers' grading remarks on a task (port; `task_grade`, decision Q16).

#### Extended by

- [`PrismaGradeRemarkRepository`](../../infrastructure/persistence/prisma-grade-remark.repository.md#prismagraderemarkrepository)

#### Constructors

##### Constructor

```ts
new GradeRemarkRepository(): GradeRemarkRepository;
```

###### Returns

[`GradeRemarkRepository`](#abstract-graderemarkrepository)

#### Methods

##### create()

```ts
abstract create(
   taskId, 
   teacherId, 
   text
): Promise<object & object>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `taskId` | `number` |
| `teacherId` | `number` |
| `text` | `string` |

###### Returns

`Promise`\<`object` & `object`\>

##### findForTask()

```ts
abstract findForTask(taskId): Promise<(object & object)[]>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `taskId` | `number` |

###### Returns

`Promise`\<(`object` & `object`)[]\>
