/**
 * Row shapes the task-management ports return. They are Prisma's generated
 * types, imported type-only: application code uses them as plain data and
 * never calls Prisma (that is infrastructure's job).
 */
import type { Prisma } from "@prisma/client";

const userSummary = {
  select: { user_id: true, firstname: true, lastname: true },
} as const;

/** The relations a task is read with (creator, assignee, priority, parent, members). */
type TaskRelations = {
  users_tasks_created_byTousers: typeof userSummary;
  users_tasks_assigned_toTousers: typeof userSummary;
  priorities: true;
  tasks: { select: { task_id: true; title: true } };
  task_members: { select: { user_id: true } };
  task_tags: { select: { tags: { select: { tag_id: true; name: true } } } };
};

/** A task's row. */
export type TaskRecord = Prisma.tasksGetPayload<object>;
/**
 * A task with its creator, assignee, priority, parent, members, tags and
 * counts.
 */
export type TaskWithRelations = Prisma.tasksGetPayload<{
  include: TaskRelations;
}>;
/** A task read with or without its relations (`includeRelations`). */
export type TaskRow = TaskRecord &
  Partial<Omit<TaskWithRelations, keyof TaskRecord>>;

/** The columns an update changes. */
export type TaskChanges = Prisma.tasksUncheckedUpdateInput;
/** A new task's columns. */
export type NewTask = Prisma.tasksUncheckedCreateInput;

/** A task and its parent, to walk up to the root. */
export type ParentLinkRecord = {
  task_id: number;
  parent_task_id: number | null;
};

/** What deciding a completion needs: the status and the people. */
export type TaskCompletionSnapshot = Pick<
  TaskRecord,
  "task_id" | "status" | "created_by" | "assigned_to"
>;

/** A member's profile: whether they are a student, and their roles. */
export type ParticipantProfile = Prisma.usersGetPayload<{
  select: {
    user_id: true;
    students: { select: { student_id: true } };
    user_roles: { select: { roles: { select: { name: true } } } };
  };
}>;

/** A student's submission for a task and its grade. */
export type StudentSubmission = Prisma.documentsGetPayload<{
  select: { document_id: true; graded_at: true; grade: true; feedback: true };
}>;

/** Filters of GET /tasks (QueryTasksDto without the paging). */
export interface TaskListFilter {
  status?: TaskRecord["status"];
  priority_id?: number;
  assigned_to?: number;
  created_by?: number;
  parent_task_id?: number;
  search?: string;
}

/** The task columns GET /tasks sorts by; anything else is a 400 (M37). */
export const TASK_SORT_KEYS = [
  "task_id",
  "title",
  "status",
  "progress",
  "deadline",
  "priority_id",
  "assigned_to",
  "created_by",
  "parent_task_id",
  "created_at",
  "updated_at",
] as const;
/** A column GET /api/tasks sorts by. */
export type TaskSortKey = (typeof TASK_SORT_KEYS)[number];

/** One page of GET /api/tasks: relations, sorting, offset and size. */
export interface TaskPageRequest {
  includeRelations: boolean;
  sortBy: TaskSortKey;
  sortOrder: "asc" | "desc";
  skip: number;
  take: number;
}
