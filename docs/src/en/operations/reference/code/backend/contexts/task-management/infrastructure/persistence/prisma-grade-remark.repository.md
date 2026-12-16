---
description: "contexts/task-management/infrastructure/persistence/prisma-grade-remark.repository in EffSync's backend code: its exports and their doc comments."
---

# contexts/task-management/infrastructure/persistence/prisma-grade-remark.repository

## Classes

### PrismaGradeRemarkRepository

Grading remarks on Prisma (`task_grade`, decision Q16).

#### Extends

- [`GradeRemarkRepository`](../../application/ports/grade-remark.repository.md#abstract-graderemarkrepository)

#### Constructors

##### Constructor

```ts
new PrismaGradeRemarkRepository(unitOfWork): PrismaGradeRemarkRepository;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `unitOfWork` | [`PrismaUnitOfWork`](../../../../shared/infrastructure/prisma/prisma-unit-of-work.md#prismaunitofwork) |

###### Returns

[`PrismaGradeRemarkRepository`](#prismagraderemarkrepository)

###### Overrides

[`GradeRemarkRepository`](../../application/ports/grade-remark.repository.md#abstract-graderemarkrepository).[`constructor`](../../application/ports/grade-remark.repository.md#constructor)

#### Methods

##### create()

```ts
create(
   taskId, 
   teacherId, 
   text
): Prisma__task_gradeClient<object & object, never, DefaultArgs, PrismaClientOptions>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `taskId` | `number` |
| `teacherId` | `number` |
| `text` | `string` |

###### Returns

`Prisma__task_gradeClient`\<`object` & `object`, `never`, `DefaultArgs`, `PrismaClientOptions`\>

###### Overrides

[`GradeRemarkRepository`](../../application/ports/grade-remark.repository.md#abstract-graderemarkrepository).[`create`](../../application/ports/grade-remark.repository.md#create)

##### findForTask()

```ts
findForTask(taskId): PrismaPromise<(object & object)[]>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `taskId` | `number` |

###### Returns

`PrismaPromise`\<(`object` & `object`)[]\>

###### Overrides

[`GradeRemarkRepository`](../../application/ports/grade-remark.repository.md#abstract-graderemarkrepository).[`findForTask`](../../application/ports/grade-remark.repository.md#findfortask)
