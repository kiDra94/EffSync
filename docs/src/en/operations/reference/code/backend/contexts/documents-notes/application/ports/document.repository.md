---
description: "contexts/documents-notes/application/ports/document.repository in EffSync's backend code: its exports and their doc comments."
---

# contexts/documents-notes/application/ports/document.repository

## Classes

### `abstract` DocumentRepository

Documents (port; Prisma in infrastructure). Each method is one of the
queries DocumentsService made before M19 (decision G1); writes join the
use case's unit of work.

#### Extended by

- [`PrismaDocumentRepository`](../../infrastructure/persistence/prisma-document.repository.md#prismadocumentrepository)

#### Constructors

##### Constructor

```ts
new DocumentRepository(): DocumentRepository;
```

###### Returns

[`DocumentRepository`](#abstract-documentrepository)

#### Methods

##### countAccessible()

```ts
abstract countAccessible(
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
| `scope` | [`DocumentScope`](document-records.md#documentscope) |

###### Returns

`Promise`\<`number`\>

##### countSentToRoomsOf()

```ts
abstract countSentToRoomsOf(documentId, userId): Promise<number>;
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

##### create()

```ts
abstract create(data): Promise<{
}>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `data` | [`NewDocument`](document-records.md#newdocument) |

###### Returns

`Promise`\<\{
\}\>

##### delete()

```ts
abstract delete(documentId): Promise<void>;
```

Deletes the document with its shares and its note and task links.

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `documentId` | `number` |

###### Returns

`Promise`\<`void`\>

##### findAll()

```ts
abstract findAll(
   scope, 
   userId, 
   taskId?
): Promise<(object & object)[]>;
```

The documents in the scope; with a task id, only those linked to it.

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `scope` | [`DocumentScope`](document-records.md#documentscope) |
| `userId` | `number` |
| `taskId?` | `number` |

###### Returns

`Promise`\<(`object` & `object`)[]\>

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

##### findGradesOf()

```ts
abstract findGradesOf(studentId): Promise<(object & object)[]>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `studentId` | `number` |

###### Returns

`Promise`\<(`object` & `object`)[]\>

##### findLinkedTask()

```ts
abstract findLinkedTask(documentId): Promise<
  | {
  tasks: {
  };
}
| null>;
```

The task the document is handed in for, if any.

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `documentId` | `number` |

###### Returns

`Promise`\<
  \| \{
  `tasks`: \{
  \};
\}
  \| `null`\>

##### findRoleNames()

```ts
abstract findRoleNames(userId): Promise<
  | {
  user_roles: object[];
}
| null>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `userId` | `number` |

###### Returns

`Promise`\<
  \| \{
  `user_roles`: `object`[];
\}
  \| `null`\>

##### findStudentProfile()

```ts
abstract findStudentProfile(userId): Promise<
  | {
  students:   | {
     student_id: number;
   }
     | null;
  user_roles: object[];
}
| null>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `userId` | `number` |

###### Returns

`Promise`\<
  \| \{
  `students`:   \| \{
     `student_id`: `number`;
   \}
     \| `null`;
  `user_roles`: `object`[];
\}
  \| `null`\>

##### findTask()

```ts
abstract findTask(taskId): Promise<
  | {
}
| null>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `taskId` | `number` |

###### Returns

`Promise`\<
  \| \{
\}
  \| `null`\>

##### findTaskForLinking()

```ts
abstract findTaskForLinking(taskId, userId): Promise<
  | {
  assigned_to: number | null;
  created_by: number;
  task_id: number;
  task_members: object[];
}
| null>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `taskId` | `number` |
| `userId` | `number` |

###### Returns

`Promise`\<
  \| \{
  `assigned_to`: `number` \| `null`;
  `created_by`: `number`;
  `task_id`: `number`;
  `task_members`: `object`[];
\}
  \| `null`\>

##### findTaskStaffIds()

```ts
abstract findTaskStaffIds(taskId, roleNames): Promise<number[]>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `taskId` | `number` |
| `roleNames` | `string`[] |

###### Returns

`Promise`\<`number`[]\>

##### findUploader()

```ts
abstract findUploader(documentId): Promise<
  | {
  added_by: number | null;
}
| null>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `documentId` | `number` |

###### Returns

`Promise`\<
  \| \{
  `added_by`: `number` \| `null`;
\}
  \| `null`\>

##### findWithRelations()

```ts
abstract findWithRelations(documentId): Promise<object & object | null>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `documentId` | `number` |

###### Returns

`Promise`\<`object` & `object` \| `null`\>

##### linkToTask()

```ts
abstract linkToTask(documentId, taskId): Promise<void>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `documentId` | `number` |
| `taskId` | `number` |

###### Returns

`Promise`\<`void`\>

##### recordGrade()

```ts
abstract recordGrade(
   documentId, 
   grade, 
   feedback, 
   graderId
): Promise<{
}>;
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

`Promise`\<\{
\}\>

##### rename()

```ts
abstract rename(documentId, name): Promise<{
}>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `documentId` | `number` |
| `name` | `string` |

###### Returns

`Promise`\<\{
\}\>
