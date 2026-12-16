---
description: "contexts/documents-notes/application/ports/document-records in EffSync's backend code: its exports and their doc comments."
---

# contexts/documents-notes/application/ports/document-records

## Interfaces

### NewDocument

A new document: the file and who added it.

#### Properties

| Property | Type |
| ------ | ------ |
| <a id="property-added-by"></a> `added_by` | `number` |
| <a id="property-file-blob"></a> `file_blob` | `Uint8Array`\<`ArrayBuffer`\> |
| <a id="property-file-size"></a> `file_size` | `number` |
| <a id="property-mime-type"></a> `mime_type` | `string` |
| <a id="property-name"></a> `name` | `string` |

## Type Aliases

### DocumentRecord

```ts
type DocumentRecord = Prisma.documentsGetPayload<object>;
```

A document's row, the file included.

***

### DocumentScope

```ts
type DocumentScope = "all" | "student" | "staff" | "related";
```

Which documents a user reaches (the three branches of findAll before M19):
all (Admin, Superuser), a student's own and shared ones, a teacher's
(#174 SR8, decision S3: all but those linked only to tasks the teacher
doesn't see), or those related to anyone else.

***

### DocumentWithRelations

```ts
type DocumentWithRelations = Prisma.documentsGetPayload<{
  include: DocumentRelations;
}>;
```

A document with its uploader, shares, grader and tasks: what the access rules
need.

***

### GradedDocument

```ts
type GradedDocument = Prisma.documentsGetPayload<{
  include: {
     graded_by_user: {
        select: {
           firstname: true;
           lastname: true;
           user_id: true;
        };
     };
     task_documents: {
        select: {
           task_id: true;
           tasks: {
              select: {
                 status: true;
                 task_id: true;
                 title: true;
              };
           };
        };
     };
  };
}>;
```

A graded submission with its grader and task.

***

### RoleNames

```ts
type RoleNames = Prisma.usersGetPayload<{
  select: {
     user_roles: {
        select: {
           roles: {
              select: {
                 name: true;
              };
           };
        };
     };
  };
}>;
```

A user's role names.

***

### StudentProfile

```ts
type StudentProfile = Prisma.usersGetPayload<{
  select: {
     students: {
        select: {
           student_id: true;
        };
     };
     user_roles: {
        select: {
           roles: {
              select: {
                 name: true;
              };
           };
        };
     };
  };
}>;
```

Whether a user is a student, and their role names.

***

### TaskDocument

```ts
type TaskDocument = Prisma.documentsGetPayload<{
  include: {
     graded_by_user: {
        select: {
           firstname: true;
           lastname: true;
           user_id: true;
        };
     };
     task_documents: {
        select: {
           task_id: true;
        };
     };
     users: {
        select: {
           firstname: true;
           lastname: true;
           user_id: true;
           username: true;
        };
     };
  };
}>;
```

A document handed in for a task, with its uploader and grader.

***

### TaskForLinking

```ts
type TaskForLinking = Prisma.tasksGetPayload<{
  select: {
     assigned_to: true;
     created_by: true;
     task_id: true;
     task_members: {
        select: {
           user_id: true;
        };
     };
  };
}>;
```

Who may link a document to the task: creator, assignee and members.

***

### TaskRecord

```ts
type TaskRecord = Prisma.tasksGetPayload<object>;
```

A task's row.
