---
description: "contexts/documents-notes/application/document-queries.service in EffSync's backend code: its exports and their doc comments."
---

# contexts/documents-notes/application/document-queries.service

## Classes

### DocumentQueriesService

Reading documents: lists, one document, grades, downloads, a task's documents.

#### Constructors

##### Constructor

```ts
new DocumentQueriesService(
   documents, 
   access, 
   storage, 
   taskVisibility
): DocumentQueriesService;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `documents` | [`DocumentRepository`](ports/document.repository.md#abstract-documentrepository) |
| `access` | [`DocumentAccessService`](document-access.service.md#documentaccessservice) |
| `storage` | [`DocumentStorage`](ports/document-storage.md#abstract-documentstorage) |
| `taskVisibility` | [`TaskVisibilityService`](../../task-management/application/task-visibility.service.md#taskvisibilityservice) |

###### Returns

[`DocumentQueriesService`](#documentqueriesservice)

#### Methods

##### findAll()

```ts
findAll(
   userId, 
   role?, 
   taskId?
): Promise<object[]>;
```

The documents the user may see; with a task id, only that task's (#153 FG2).

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `userId` | `number` |
| `role?` | `string` |
| `taskId?` | `number` |

###### Returns

`Promise`\<`object`[]\>

##### findOne()

```ts
findOne(
   id, 
   userId, 
   role?
): Promise<
  | {
  graded_by_user:   | {
     firstname: string;
     lastname: string;
     user_id: number;
     username: string;
   }
     | null;
  grader:   | {
     firstname: string;
     full_name: string;
     lastname: string;
     role: string | null;
     user_id: number;
     username: string;
   }
     | null;
  is_gradeable: boolean;
  linked_task_ids: number[];
  permissions: {
     can_delete: boolean;
     can_download: boolean;
     can_edit: boolean;
     can_grade: boolean;
     can_resubmit: boolean;
     can_view: boolean;
  };
  primary_task_id: number;
  task_documents: object[];
  uploader:   | {
     firstname: string;
     full_name: string;
     lastname: string;
     role: string | null;
     user_id: number;
     username: string;
   }
     | null;
  users:   | {
     firstname: string;
     lastname: string;
     students:   | {
        student_id: number;
      }
        | null;
     user_id: number;
     user_roles: (object & object)[];
     username: string;
   }
     | null;
}
  | {
  created_at: Date | null;
  document_id: number;
  file_size: number | null;
  mime_type: string | null;
  name: string | null;
}>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `id` | `string` \| `number` |
| `userId` | `number` |
| `role?` | `string` |

###### Returns

`Promise`\<
  \| \{
  `graded_by_user`:   \| \{
     `firstname`: `string`;
     `lastname`: `string`;
     `user_id`: `number`;
     `username`: `string`;
   \}
     \| `null`;
  `grader`:   \| \{
     `firstname`: `string`;
     `full_name`: `string`;
     `lastname`: `string`;
     `role`: `string` \| `null`;
     `user_id`: `number`;
     `username`: `string`;
   \}
     \| `null`;
  `is_gradeable`: `boolean`;
  `linked_task_ids`: `number`[];
  `permissions`: \{
     `can_delete`: `boolean`;
     `can_download`: `boolean`;
     `can_edit`: `boolean`;
     `can_grade`: `boolean`;
     `can_resubmit`: `boolean`;
     `can_view`: `boolean`;
  \};
  `primary_task_id`: `number`;
  `task_documents`: `object`[];
  `uploader`:   \| \{
     `firstname`: `string`;
     `full_name`: `string`;
     `lastname`: `string`;
     `role`: `string` \| `null`;
     `user_id`: `number`;
     `username`: `string`;
   \}
     \| `null`;
  `users`:   \| \{
     `firstname`: `string`;
     `lastname`: `string`;
     `students`:   \| \{
        `student_id`: `number`;
      \}
        \| `null`;
     `user_id`: `number`;
     `user_roles`: (`object` & `object`)[];
     `username`: `string`;
   \}
     \| `null`;
\}
  \| \{
  `created_at`: `Date` \| `null`;
  `document_id`: `number`;
  `file_size`: `number` \| `null`;
  `mime_type`: `string` \| `null`;
  `name`: `string` \| `null`;
\}\>

##### getDocumentsByTask()

```ts
getDocumentsByTask(
   taskId, 
   userId, 
   role?
): Promise<object[]>;
```

The documents linked to a task: for Admin and Superuser, the task's
creator, and a teacher who sees the task (#174 SR8, decision S3).

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `taskId` | `number` |
| `userId` | `number` |
| `role?` | `string` |

###### Returns

`Promise`\<`object`[]\>

##### getDownloadPayload()

```ts
getDownloadPayload(
   id, 
   userId, 
   role?
): Promise<{
  fileName: string;
  mimeType: string;
  stream: Readable;
}>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `id` | `number` |
| `userId` | `number` |
| `role?` | `string` |

###### Returns

`Promise`\<\{
  `fileName`: `string`;
  `mimeType`: `string`;
  `stream`: `Readable`;
\}\>

##### getMyGrades()

```ts
getMyGrades(studentId): Promise<object[]>;
```

The current student's graded documents with grade and feedback.

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `studentId` | `number` |

###### Returns

`Promise`\<`object`[]\>
