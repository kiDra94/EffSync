/**
 * The Task aggregate's rules (L1, `11_…:29-31`): hierarchy, locking and
 * status. Pure functions over the task's data, so the use cases in
 * application/ apply the same rules everywhere.
 */

/** The fields the rules read. */
interface TaskState {
  task_id: number;
  parent_task_id?: number | null;
  // T101 (M33): every task has one; the ghost user 0 for deleted accounts
  created_by: number;
  is_locked?: boolean | null;
}

/** A task's link to its parent, for walking up the hierarchy. */
interface ParentLink {
  task_id: number;
  parent_task_id: number | null;
}

/** T100: a task is COMPLETED only at 100 % progress. */
export function isCompletionWithoutFullProgress(
  status: string | null | undefined,
  progress: number | null | undefined,
): boolean {
  return status === "COMPLETED" && (progress ?? 0) < 100;
}

/**
 * Everyone involved in a task (T44, T107): its creator, its assignee and its
 * members, each once.
 */
export function involvedUsers(
  task: { created_by: number; assigned_to?: number | null },
  memberIds: (number | null)[],
): number[] {
  const ids = [task.created_by, task.assigned_to, ...memberIds].filter(
    (id): id is number => id !== null && id !== undefined,
  );
  return [...new Set(ids)];
}

/**
 * Tag names (T59, decision Q8e): trimmed, single spaces, lowercase, unique,
 * so "Mathe" and "mathe " are one tag.
 */
export function normalizeTags(names: string[]): string[] {
  const normalized = names
    .map((name) => name.trim().replace(/\s+/g, " ").toLowerCase())
    .filter((name) => name.length > 0);
  return [...new Set(normalized)];
}

/** How long a lock holds (overdue and manual locks). */
export const LOCK_DURATION_MS = 7 * 24 * 60 * 60 * 1000;

/** Whether a task would become its own parent. */
export function isOwnParent(taskId: number, parentTaskId: number): boolean {
  return taskId === parentTaskId;
}

/**
 * Whether making `parentTaskId` the parent of `taskId` would create a cycle:
 * walks up from the new parent through `parentOf` until the root.
 */
export async function wouldCreateCycle(
  taskId: number,
  parentTaskId: number,
  parentOf: (taskId: number) => Promise<ParentLink | null>,
): Promise<boolean> {
  let current = await parentOf(parentTaskId);
  const visited = new Set<number>([taskId]);

  while (current) {
    if (visited.has(current.task_id)) return true;
    visited.add(current.task_id);
    if (!current.parent_task_id) break;
    current = await parentOf(current.parent_task_id);
  }
  return false;
}

/** The id of the top-level task (the project, decision Q2) above `taskId`. */
export async function findRootId(
  taskId: number,
  parentOf: (taskId: number) => Promise<ParentLink | null>,
): Promise<number> {
  let current = await parentOf(taskId);
  const visited = new Set<number>();
  while (current?.parent_task_id && !visited.has(current.task_id)) {
    visited.add(current.task_id);
    const parent = await parentOf(current.parent_task_id);
    if (!parent) break;
    current = parent;
  }
  return current?.task_id ?? taskId;
}

/** Fields an update ignores: the creator and the lock have use cases of their own. */
const IGNORED_ON_UPDATE = new Set([
  "created_by",
  "is_locked",
  "locked_reason",
  "locked_until",
]);

const sameValue = (sent: unknown, stored: unknown): boolean => {
  if (sent === null || stored === null || stored === undefined) {
    return (sent ?? null) === (stored ?? null);
  }
  if (stored instanceof Date) {
    const time = new Date(sent as string | Date).getTime();
    return time === stored.getTime();
  }
  return typeof sent !== "object" && sent === stored;
};

/**
 * The fields an update really changes (#174 SR5): the task form sends the
 * whole task, so a field sent with the value it has is no change. Tags and
 * rules count as changed whenever they are sent.
 */
export function changedTaskFields(
  stored: Record<string, unknown>,
  input: Record<string, unknown>,
): string[] {
  return Object.entries(input)
    .filter(([, value]) => value !== undefined)
    .filter(([field]) => !IGNORED_ON_UPDATE.has(field))
    .filter(([field, value]) => !sameValue(value, stored[field]))
    .map(([field]) => field);
}

/** A locked task can only be changed by its creator. */
export function mayChangeLockedTask(
  task: TaskState,
  userId: number | undefined,
): boolean {
  return !(task.is_locked && userId && task.created_by !== userId);
}

/** Only the creator locks or unlocks a task by hand. */
export function mayLock(task: TaskState, userId: number): boolean {
  return task.created_by === userId;
}

type TaskTreeNode<T> = T & { subtasks: TaskTreeNode<T>[] };

/** The task with its subtasks nested below it, from a flat list. */
export function buildTree<T extends TaskState>(
  allTasks: T[],
  taskId: number,
): TaskTreeNode<T> | undefined {
  const taskMap = new Map<number, TaskTreeNode<T>>();

  allTasks.forEach((task) => {
    taskMap.set(task.task_id, { ...task, subtasks: [] });
  });
  taskMap.forEach((task) => {
    const current = taskMap.get(task.task_id);
    const parent =
      task.parent_task_id != null
        ? taskMap.get(task.parent_task_id)
        : undefined;
    if (current) parent?.subtasks.push(current);
  });

  return taskMap.get(taskId);
}

/**
 * Whole calendar days from today to the deadline (0 today), the same count
 * as the deadline mail (review M23).
 */
export function calendarDaysUntil(deadline: Date, now = new Date()): number {
  const today = new Date(now);
  today.setHours(0, 0, 0, 0);
  const day = new Date(deadline);
  day.setHours(0, 0, 0, 0);
  return Math.round((day.getTime() - today.getTime()) / (24 * 60 * 60 * 1000));
}
