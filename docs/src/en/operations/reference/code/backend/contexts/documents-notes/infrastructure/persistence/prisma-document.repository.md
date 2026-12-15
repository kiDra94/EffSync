---
description: "contexts/documents-notes/infrastructure/persistence/prisma-document.repository in EffSync's backend code: its exports and their doc comments."
---

# contexts/documents-notes/infrastructure/persistence/prisma-document.repository

## Classes

### PrismaDocumentRepository

DocumentRepository on Prisma: the queries DocumentsService made before M19
(decision G1), all through the unit of work.

#### Extends

- [`DocumentRepository`](../../application/ports/document.repository.md#abstract-documentrepository)

#### Constructors

##### Constructor

```ts
new PrismaDocumentRepository(unitOfWork): PrismaDocumentRepository;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `unitOfWork` | [`PrismaUnitOfWork`](../../../../shared/infrastructure/prisma/prisma-unit-of-work.md#prismaunitofwork) |

###### Returns

[`PrismaDocumentRepository`](#prismadocumentrepository)

###### Overrides

[`DocumentRepository`](../../application/ports/document.repository.md#abstract-documentrepository).[`constructor`](../../application/ports/document.repository.md#constructor)

#### Methods

##### countAccessible()

```ts
countAccessible(
   documentId, 
   userId, 
   scope
): Promise<number>;
```

1 if the document is in the user's scope (see DocumentScope), else 0.

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `documentId` | `number` |
| `userId` | `number` |
| `scope` | [`DocumentScope`](../../application/ports/document-records.md#documentscope) |

###### Returns

`Promise`\<`number`\>

###### Overrides

[`DocumentRepository`](../../application/ports/document.repository.md#abstract-documentrepository).[`countAccessible`](../../application/ports/document.repository.md#countaccessible)

##### countSentToRoomsOf()

```ts
countSentToRoomsOf(documentId, userId): Promise<number>;
```

#147 FE12 (decision K12): how many messages name the document
("document:\<id\>") in rooms the user is an active member of.

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `documentId` | `number` |
| `userId` | `number` |

###### Returns

`Promise`\<`number`\>

###### Overrides

[`DocumentRepository`](../../application/ports/document.repository.md#abstract-documentrepository).[`countSentToRoomsOf`](../../application/ports/document.repository.md#countsenttoroomsof)

##### create()

```ts
create(data): Prisma__documentsClient<{
}, never, DefaultArgs, PrismaClientOptions>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `data` | [`NewDocument`](../../application/ports/document-records.md#newdocument) |

###### Returns

`Prisma__documentsClient`\<\{
\}, `never`, `DefaultArgs`, `PrismaClientOptions`\>

###### Overrides

[`DocumentRepository`](../../application/ports/document.repository.md#abstract-documentrepository).[`create`](../../application/ports/document.repository.md#create)

##### delete()

```ts
delete(documentId): Promise<void>;
```

Deletes the document with its shares and its note and task links.

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `documentId` | `number` |

###### Returns

`Promise`\<`void`\>

###### Overrides

[`DocumentRepository`](../../application/ports/document.repository.md#abstract-documentrepository).[`delete`](../../application/ports/document.repository.md#delete)

##### findAll()

```ts
findAll(
   scope, 
   userId, 
   taskId?
): Promise<(object & object)[]>;
```

The documents in the scope; with a task id, only those linked to it.

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `scope` | [`DocumentScope`](../../application/ports/document-records.md#documentscope) |
| `userId` | `number` |
| `taskId?` | `number` |

###### Returns

`Promise`\<(`object` & `object`)[]\>

###### Overrides

[`DocumentRepository`](../../application/ports/document.repository.md#abstract-documentrepository).[`findAll`](../../application/ports/document.repository.md#findall)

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

[`DocumentRepository`](../../application/ports/document.repository.md#abstract-documentrepository).[`findForTask`](../../application/ports/document.repository.md#findfortask)

##### findGradesOf()

```ts
findGradesOf(studentId): PrismaPromise<(object & object)[]>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `studentId` | `number` |

###### Returns

`PrismaPromise`\<(`object` & `object`)[]\>

###### Overrides

[`DocumentRepository`](../../application/ports/document.repository.md#abstract-documentrepository).[`findGradesOf`](../../application/ports/document.repository.md#findgradesof)

##### findLinkedTask()

```ts
findLinkedTask(documentId): Prisma__task_documentsClient<object & object | null, null, DefaultArgs, PrismaClientOptions>;
```

The task the document is handed in for, if any.

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `documentId` | `number` |

###### Returns

`Prisma__task_documentsClient`\<`object` & `object` \| `null`, `null`, `DefaultArgs`, `PrismaClientOptions`\>

###### Overrides

[`DocumentRepository`](../../application/ports/document.repository.md#abstract-documentrepository).[`findLinkedTask`](../../application/ports/document.repository.md#findlinkedtask)

##### findRoleNames()

```ts
findRoleNames(userId): Prisma__usersClient<
  | {
  user_roles: object[];
}
| null, null, DefaultArgs, PrismaClientOptions>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `userId` | `number` |

###### Returns

`Prisma__usersClient`\<
  \| \{
  `user_roles`: `object`[];
\}
  \| `null`, `null`, `DefaultArgs`, `PrismaClientOptions`\>

###### Overrides

[`DocumentRepository`](../../application/ports/document.repository.md#abstract-documentrepository).[`findRoleNames`](../../application/ports/document.repository.md#findrolenames)

##### findStudentProfile()

```ts
findStudentProfile(userId): Prisma__usersClient<
  | {
  students:   | {
     student_id: number;
   }
     | null;
  user_roles: object[];
}
| null, null, DefaultArgs, PrismaClientOptions>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `userId` | `number` |

###### Returns

`Prisma__usersClient`\<
  \| \{
  `students`:   \| \{
     `student_id`: `number`;
   \}
     \| `null`;
  `user_roles`: `object`[];
\}
  \| `null`, `null`, `DefaultArgs`, `PrismaClientOptions`\>

###### Overrides

[`DocumentRepository`](../../application/ports/document.repository.md#abstract-documentrepository).[`findStudentProfile`](../../application/ports/document.repository.md#findstudentprofile)

##### findTask()

```ts
findTask(taskId): Prisma__tasksClient<
  | {
}
| null, null, DefaultArgs, PrismaClientOptions>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `taskId` | `number` |

###### Returns

`Prisma__tasksClient`\<
  \| \{
\}
  \| `null`, `null`, `DefaultArgs`, `PrismaClientOptions`\>

###### Overrides

[`DocumentRepository`](../../application/ports/document.repository.md#abstract-documentrepository).[`findTask`](../../application/ports/document.repository.md#findtask)

##### findTaskForLinking()

```ts
findTaskForLinking(taskId, userId): Prisma__tasksClient<
  | {
  assigned_to: number | null;
  created_by: number;
  task_id: number;
  task_members: object[];
}
| null, null, DefaultArgs, PrismaClientOptions>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `taskId` | `number` |
| `userId` | `number` |

###### Returns

`Prisma__tasksClient`\<
  \| \{
  `assigned_to`: `number` \| `null`;
  `created_by`: `number`;
  `task_id`: `number`;
  `task_members`: `object`[];
\}
  \| `null`, `null`, `DefaultArgs`, `PrismaClientOptions`\>

###### Overrides

[`DocumentRepository`](../../application/ports/document.repository.md#abstract-documentrepository).[`findTaskForLinking`](../../application/ports/document.repository.md#findtaskforlinking)

##### findTaskStaffIds()

```ts
findTaskStaffIds(taskId, roleNames): Promise<number[]>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `taskId` | `number` |
| `roleNames` | `string`[] |

###### Returns

`Promise`\<`number`[]\>

###### Overrides

[`DocumentRepository`](../../application/ports/document.repository.md#abstract-documentrepository).[`findTaskStaffIds`](../../application/ports/document.repository.md#findtaskstaffids)

##### findUploader()

```ts
findUploader(documentId): Prisma__documentsClient<
  | {
  added_by: number | null;
}
| null, null, DefaultArgs, PrismaClientOptions>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `documentId` | `number` |

###### Returns

`Prisma__documentsClient`\<
  \| \{
  `added_by`: `number` \| `null`;
\}
  \| `null`, `null`, `DefaultArgs`, `PrismaClientOptions`\>

###### Overrides

[`DocumentRepository`](../../application/ports/document.repository.md#abstract-documentrepository).[`findUploader`](../../application/ports/document.repository.md#finduploader)

##### findWithRelations()

```ts
findWithRelations(documentId): Prisma__documentsClient<object & object | null, null, DefaultArgs, PrismaClientOptions>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `documentId` | `number` |

###### Returns

`Prisma__documentsClient`\<`object` & `object` \| `null`, `null`, `DefaultArgs`, `PrismaClientOptions`\>

###### Overrides

[`DocumentRepository`](../../application/ports/document.repository.md#abstract-documentrepository).[`findWithRelations`](../../application/ports/document.repository.md#findwithrelations)

##### linkToTask()

```ts
linkToTask(documentId, taskId): Promise<void>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `documentId` | `number` |
| `taskId` | `number` |

###### Returns

`Promise`\<`void`\>

###### Overrides

[`DocumentRepository`](../../application/ports/document.repository.md#abstract-documentrepository).[`linkToTask`](../../application/ports/document.repository.md#linktotask)

##### recordGrade()

```ts
recordGrade(
   documentId, 
   grade, 
   feedback, 
   graderId
): Prisma__documentsClient<{
}, never, DefaultArgs, PrismaClientOptions>;
```

Stores the grade and the feedback, with the grader and the time.

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `documentId` | `number` |
| `grade` | `string` \| `null` |
| `feedback` | `string` \| `null` |
| `graderId` | `number` |

###### Returns

`Prisma__documentsClient`\<\{
\}, `never`, `DefaultArgs`, `PrismaClientOptions`\>

###### Overrides

[`DocumentRepository`](../../application/ports/document.repository.md#abstract-documentrepository).[`recordGrade`](../../application/ports/document.repository.md#recordgrade)

##### rename()

```ts
rename(documentId, name): Prisma__documentsClient<{
}, never, DefaultArgs, PrismaClientOptions>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `documentId` | `number` |
| `name` | `string` |

###### Returns

`Prisma__documentsClient`\<\{
\}, `never`, `DefaultArgs`, `PrismaClientOptions`\>

###### Overrides

[`DocumentRepository`](../../application/ports/document.repository.md#abstract-documentrepository).[`rename`](../../application/ports/document.repository.md#rename)
