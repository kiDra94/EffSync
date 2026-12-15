import type {
  DocumentRecord,
  DocumentScope,
  DocumentWithRelations,
  GradedDocument,
  NewDocument,
  RoleNames,
  StudentProfile,
  TaskDocument,
  TaskForLinking,
  TaskRecord,
} from "./document-records";

/**
 * Documents (port; Prisma in infrastructure). Each method is one of the
 * queries DocumentsService made before M19 (decision G1); writes join the
 * use case's unit of work.
 */
export abstract class DocumentRepository {
  abstract findWithRelations(
    documentId: number,
  ): Promise<DocumentWithRelations | null>;
  abstract findUploader(
    documentId: number,
  ): Promise<{ added_by: number | null } | null>;
  /** 1 if the document is in the user's scope (see DocumentScope), else 0. */
  abstract countAccessible(
    documentId: number,
    userId: number,
    scope: DocumentScope,
  ): Promise<number>;
  /**
   * #147 FE12 (decision K12): how many messages name the document
   * ("document:<id>") in rooms the user is an active member of.
   */
  abstract countSentToRoomsOf(
    documentId: number,
    userId: number,
  ): Promise<number>;
  /** The documents in the scope; with a task id, only those linked to it. */
  abstract findAll(
    scope: DocumentScope,
    userId: number,
    taskId?: number,
  ): Promise<DocumentWithRelations[]>;
  abstract findGradesOf(studentId: number): Promise<GradedDocument[]>;
  abstract findForTask(taskId: number): Promise<TaskDocument[]>;
  /** The task the document is handed in for, if any. */
  abstract findLinkedTask(
    documentId: number,
  ): Promise<{ tasks: TaskRecord } | null>;

  // the requester (identity data read the same way as before M19)
  abstract findRoleNames(userId: number): Promise<RoleNames | null>;
  abstract findStudentProfile(userId: number): Promise<StudentProfile | null>;
  // #179 (finding 4): the staff among a task's creator, assignee and members
  abstract findTaskStaffIds(
    taskId: number,
    roleNames: string[],
  ): Promise<number[]>;
  // the task a document is linked to (task data read the same way)
  abstract findTaskForLinking(
    taskId: number,
    userId: number,
  ): Promise<TaskForLinking | null>;
  abstract findTask(taskId: number): Promise<TaskRecord | null>;

  abstract create(data: NewDocument): Promise<DocumentRecord>;
  abstract linkToTask(documentId: number, taskId: number): Promise<void>;
  abstract rename(documentId: number, name: string): Promise<DocumentRecord>;
  /** Stores the grade and the feedback, with the grader and the time. */
  abstract recordGrade(
    documentId: number,
    grade: string | null,
    feedback: string | null,
    graderId: number,
  ): Promise<DocumentRecord>;
  /** Deletes the document with its shares and its note and task links. */
  abstract delete(documentId: number): Promise<void>;
}
