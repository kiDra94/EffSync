---
description: "contexts/documents-notes/application/document-grading.service in EffSync's backend code: its exports and their doc comments."
---

# contexts/documents-notes/application/document-grading.service

## Classes

### DocumentGradingService

Grading a student's document and releasing its task for a resubmission.

#### Constructors

##### Constructor

```ts
new DocumentGradingService(
   documents, 
   access, 
   taskCompletion, 
   taskResubmission, 
   unitOfWork, 
   notifier
): DocumentGradingService;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `documents` | [`DocumentRepository`](ports/document.repository.md#abstract-documentrepository) |
| `access` | [`DocumentAccessService`](document-access.service.md#documentaccessservice) |
| `taskCompletion` | [`TaskCompletionService`](../../task-management/application/task-completion.service.md#taskcompletionservice) |
| `taskResubmission` | [`TaskResubmissionService`](../../task-management/application/task-resubmission.service.md#taskresubmissionservice) |
| `unitOfWork` | [`UnitOfWork`](../../../shared/application/unit-of-work.md#abstract-unitofwork) |
| `notifier` | [`Notifier`](../../notifications/application/notifier.md#abstract-notifier) |

###### Returns

[`DocumentGradingService`](#documentgradingservice)

#### Methods

##### allowResubmit()

```ts
allowResubmit(
   documentId, 
   newDeadline, 
   userId, 
   role?
): Promise<{
  document_id: number;
  message: string;
  new_deadline: Date | undefined;
  task_id: number;
  task_title: string | null;
}>;
```

Lets the student upload again: unlocks the graded document's task. The
role is checked by RolesGuard on PATCH /documents/:id/allow-resubmit.

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `documentId` | `number` |
| `newDeadline` | `Date` \| `undefined` |
| `userId` | `number` |
| `role?` | `string` |

###### Returns

`Promise`\<\{
  `document_id`: `number`;
  `message`: `string`;
  `new_deadline`: `Date` \| `undefined`;
  `task_id`: `number`;
  `task_title`: `string` \| `null`;
\}\>

##### grade()

```ts
grade(
   id, 
   input, 
   graderId, 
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
| `input` | \{ `feedback?`: `string`; `grade?`: `string`; \} |
| `input.feedback?` | `string` |
| `input.grade?` | `string` |
| `graderId` | `number` |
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
