---
description: "contexts/documents-notes/presentation/documents.controller in EffSync's backend code: its exports and their doc comments."
---

# contexts/documents-notes/presentation/documents.controller

## Classes

### DocumentsController

The routes of /api/documents: upload, download, rename, delete, and the
hand-in and grading of a task's submissions. The guards check the token,
then the role, then the permission (T97).

#### Constructors

##### Constructor

```ts
new DocumentsController(
   queries, 
   uploads, 
   grading
): DocumentsController;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `queries` | [`DocumentQueriesService`](../application/document-queries.service.md#documentqueriesservice) |
| `uploads` | [`DocumentUploadsService`](../application/document-uploads.service.md#documentuploadsservice) |
| `grading` | [`DocumentGradingService`](../application/document-grading.service.md#documentgradingservice) |

###### Returns

[`DocumentsController`](#documentscontroller)

#### Methods

##### allowResubmit()

```ts
allowResubmit(
   id, 
   body, 
   req
): Promise<{
  document_id: number;
  message: string;
  new_deadline: Date | undefined;
  task_id: number;
  task_title: string | null;
}>;
```

Lets the student upload again: unlocks the task (staff only).

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `id` | `number` |
| `body` | [`AllowResubmitDto`](dto/allow-resubmit.dto.md#allowresubmitdto) |
| `req` | [`AuthenticatedRequest`](../../identity-access/presentation/security/authenticated-request.md#authenticatedrequest) |

###### Returns

`Promise`\<\{
  `document_id`: `number`;
  `message`: `string`;
  `new_deadline`: `Date` \| `undefined`;
  `task_id`: `number`;
  `task_title`: `string` \| `null`;
\}\>

##### download()

```ts
download(
   id, 
   req, 
   res
): Promise<StreamableFile>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `id` | `number` |
| `req` | [`AuthenticatedRequest`](../../identity-access/presentation/security/authenticated-request.md#authenticatedrequest) |
| `res` | `Response` |

###### Returns

`Promise`\<`StreamableFile`\>

##### findAll()

```ts
findAll(req, query): Promise<object[]>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `req` | [`AuthenticatedRequest`](../../identity-access/presentation/security/authenticated-request.md#authenticatedrequest) |
| `query` | [`ListDocumentsQueryDto`](dto/list-documents-query.dto.md#listdocumentsquerydto) |

###### Returns

`Promise`\<`object`[]\>

##### findOne()

```ts
findOne(id, req): Promise<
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
| `id` | `number` |
| `req` | [`AuthenticatedRequest`](../../identity-access/presentation/security/authenticated-request.md#authenticatedrequest) |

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
getDocumentsByTask(taskId, req): Promise<object[]>;
```

The documents linked to a task: for staff and the task's creator.

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `taskId` | `number` |
| `req` | [`AuthenticatedRequest`](../../identity-access/presentation/security/authenticated-request.md#authenticatedrequest) |

###### Returns

`Promise`\<`object`[]\>

##### getMyGrades()

```ts
getMyGrades(req): Promise<object[]>;
```

The current student's grades.

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `req` | [`AuthenticatedRequest`](../../identity-access/presentation/security/authenticated-request.md#authenticatedrequest) |

###### Returns

`Promise`\<`object`[]\>

##### grade()

```ts
grade(
   id, 
   dto, 
   req
): Promise<{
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
}>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `id` | `number` |
| `dto` | [`GradeDocumentDto`](dto/grade-document.dto.md#gradedocumentdto) |
| `req` | [`AuthenticatedRequest`](../../identity-access/presentation/security/authenticated-request.md#authenticatedrequest) |

###### Returns

`Promise`\<\{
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
\}\>

##### remove()

```ts
remove(id, req): Promise<{
  document_id: number;
  message: string;
}>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `id` | `number` |
| `req` | [`AuthenticatedRequest`](../../identity-access/presentation/security/authenticated-request.md#authenticatedrequest) |

###### Returns

`Promise`\<\{
  `document_id`: `number`;
  `message`: `string`;
\}\>

##### update()

```ts
update(
   id, 
   dto, 
   req
): Promise<{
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
}>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `id` | `number` |
| `dto` | [`UpdateDocumentDto`](dto/update-document.dto.md#updatedocumentdto) |
| `req` | [`AuthenticatedRequest`](../../identity-access/presentation/security/authenticated-request.md#authenticatedrequest) |

###### Returns

`Promise`\<\{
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
\}\>

##### uploadFile()

```ts
uploadFile(
   file, 
   body, 
   req
): Promise<{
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
}>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `file` | `File` |
| `body` | [`UploadDocumentDto`](dto/upload-document.dto.md#uploaddocumentdto) |
| `req` | [`AuthenticatedRequest`](../../identity-access/presentation/security/authenticated-request.md#authenticatedrequest) |

###### Returns

`Promise`\<\{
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
\}\>
