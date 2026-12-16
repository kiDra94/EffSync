/**
 * Row shapes the documents-notes ports return: Prisma's generated types,
 * imported type-only (decision G1).
 */
import type { Prisma } from "@prisma/client";

/** What a document is read with (DocumentsService.relationInclude before M19). */
type DocumentRelations = {
  users: {
    select: {
      user_id: true;
      firstname: true;
      lastname: true;
      username: true;
      students: { select: { student_id: true } };
      user_roles: { include: { roles: true } };
    };
  };
  document_shares: { select: { user_id: true } };
  graded_by_user: {
    select: { user_id: true; firstname: true; lastname: true; username: true };
  };
  task_documents: {
    select: {
      task_id: true;
      tasks: { select: { task_id: true; created_by: true } };
    };
  };
};

/** A document's row, the file included. */
export type DocumentRecord = Prisma.documentsGetPayload<object>;
/**
 * A document with its uploader, shares, grader and tasks: what the access rules
 * need.
 */
export type DocumentWithRelations = Prisma.documentsGetPayload<{
  include: DocumentRelations;
}>;

/** A graded submission with its grader and task. */
export type GradedDocument = Prisma.documentsGetPayload<{
  include: {
    graded_by_user: {
      select: { user_id: true; firstname: true; lastname: true };
    };
    task_documents: {
      select: {
        task_id: true;
        tasks: { select: { task_id: true; title: true; status: true } };
      };
    };
  };
}>;

/** A document handed in for a task, with its uploader and grader. */
export type TaskDocument = Prisma.documentsGetPayload<{
  include: {
    users: {
      select: {
        user_id: true;
        firstname: true;
        lastname: true;
        username: true;
      };
    };
    graded_by_user: {
      select: { user_id: true; firstname: true; lastname: true };
    };
    task_documents: { select: { task_id: true } };
  };
}>;

/** Who may link a document to the task: creator, assignee and members. */
export type TaskForLinking = Prisma.tasksGetPayload<{
  select: {
    task_id: true;
    created_by: true;
    assigned_to: true;
    task_members: { select: { user_id: true } };
  };
}>;

/** A task's row. */
export type TaskRecord = Prisma.tasksGetPayload<object>;

/** A user's role names. */
export type RoleNames = Prisma.usersGetPayload<{
  select: { user_roles: { select: { roles: { select: { name: true } } } } };
}>;
/** Whether a user is a student, and their role names. */
export type StudentProfile = Prisma.usersGetPayload<{
  select: {
    students: { select: { student_id: true } };
    user_roles: { select: { roles: { select: { name: true } } } };
  };
}>;

/**
 * Which documents a user reaches (the three branches of findAll before M19):
 * all (Admin, Superuser), a student's own and shared ones, a teacher's
 * (#174 SR8, decision S3: all but those linked only to tasks the teacher
 * doesn't see), or those related to anyone else.
 */
export type DocumentScope = "all" | "student" | "staff" | "related";

/** A new document: the file and who added it. */
export interface NewDocument {
  name: string;
  file_blob: Uint8Array<ArrayBuffer>;
  file_size: number;
  mime_type: string;
  added_by: number;
}
