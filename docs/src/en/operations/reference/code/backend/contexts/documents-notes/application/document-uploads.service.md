---
description: "contexts/documents-notes/application/document-uploads.service in EffSync's backend code: its exports and their doc comments."
---

# contexts/documents-notes/application/document-uploads.service

## Classes

### DocumentUploadsService

Uploading, renaming and deleting documents.

#### Constructors

##### Constructor

```ts
new DocumentUploadsService(
   documents, 
   access, 
   files, 
   storage, 
   unitOfWork, 
   notifier
): DocumentUploadsService;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `documents` | [`DocumentRepository`](ports/document.repository.md#abstract-documentrepository) |
| `access` | [`DocumentAccessService`](document-access.service.md#documentaccessservice) |
| `files` | [`FileInspector`](../../../shared/application/file-inspector.md#abstract-fileinspector) |
| `storage` | [`DocumentStorage`](ports/document-storage.md#abstract-documentstorage) |
| `unitOfWork` | [`UnitOfWork`](../../../shared/application/unit-of-work.md#abstract-unitofwork) |
| `notifier` | [`Notifier`](../../notifications/application/notifier.md#abstract-notifier) |

###### Returns

[`DocumentUploadsService`](#documentuploadsservice)

#### Methods

##### create()

```ts
create(
   file, 
   userId, 
   role?, 
   taskId?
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
| `file` | `UploadedFile` |
| `userId` | `number` |
| `role?` | `string` |
| `taskId?` | `number` |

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
remove(
   id, 
   userId, 
   role?
): Promise<{
  document_id: number;
  message: string;
}>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `id` | `string` \| `number` |
| `userId` | `number` |
| `role?` | `string` |

###### Returns

`Promise`\<\{
  `document_id`: `number`;
  `message`: `string`;
\}\>

##### update()

```ts
update(
   id, 
   input, 
   userId, 
   role?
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
| `input` | \{ `name`: `string`; \} |
| `input.name` | `string` |
| `userId` | `number` |
| `role?` | `string` |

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
