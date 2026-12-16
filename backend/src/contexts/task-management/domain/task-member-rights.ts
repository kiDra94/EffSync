/**
 * Task-level member rights (T99, `07_…:29-31`, decision I4, M38): each
 * membership carries READ/WRITE/EXECUTE. READ lists the members, WRITE adds
 * and removes them, EXECUTE changes their flags. A new member gets READ:
 * the default of `task_members.flags`, which the migration also gave the
 * existing memberships.
 */
export const TaskFlags = {
  READ: 4,
  WRITE: 2,
  EXECUTE: 1,
  RWX: 7,
} as const;

/** One task's people as the rights see them: creator, assignee, member row. */
interface TaskAccess {
  createdBy: number;
  assignedTo: number | null;
  memberFlags: number | null;
}

/**
 * A user's flags on a task, combined over the task and every task above it
 * (`chain`, the task first): Admin/Superuser and a creator have every flag,
 * an assignee READ+WRITE, an explicit member their row's flags, anyone else
 * none.
 */
export function effectiveTaskFlags(access: {
  userId: number;
  chain: TaskAccess[];
  privileged: boolean;
}): number {
  if (access.privileged) return TaskFlags.RWX;
  let flags = 0;
  for (const task of access.chain) {
    if (task.createdBy === access.userId) return TaskFlags.RWX;
    flags |= task.memberFlags ?? 0;
    if (task.assignedTo === access.userId) {
      flags |= TaskFlags.READ | TaskFlags.WRITE;
    }
  }
  return flags & TaskFlags.RWX;
}

/**
 * How far a user may change a task (#174 SR5, decision S1):
 * - `full`: every field; Admin/Superuser and the creator of the task or of
 *   a task above it (who has every flag, effectiveTaskFlags);
 * - `write`: a member row with WRITE on the task or above; every field but
 *   the deadline, the assignee and the parent;
 * - `progress`: the assignee or a member without WRITE; only the status and
 *   the progress (the assignee's READ+WRITE is for the members, not this);
 * - `none`: anyone else.
 */
export type TaskEditAccess = "full" | "write" | "progress" | "none";

/**
 * How far the user may change the task, from the task and the tasks above it
 * (the chain) and whether the user is an administrator.
 */
export function taskEditAccess(access: {
  userId: number;
  chain: TaskAccess[];
  privileged: boolean;
}): TaskEditAccess {
  const { userId, chain } = access;
  if (access.privileged || chain.some((task) => task.createdBy === userId)) {
    return "full";
  }
  const memberFlags = chain.reduce(
    (flags, task) => flags | (task.memberFlags ?? 0),
    0,
  );
  if (memberFlags & TaskFlags.WRITE) return "write";
  const takesPart = chain.some(
    (task) => task.assignedTo === userId || task.memberFlags !== null,
  );
  return takesPart ? "progress" : "none";
}

/** The fields each access may change; `full` changes every field. */
const PROGRESS_FIELDS = new Set(["status", "progress"]);
const OWNER_FIELDS = new Set(["deadline", "assigned_to", "parent_task_id"]);

/** The changed fields the access doesn't allow, empty when it may (S1). */
export function fieldsBeyondAccess(
  access: TaskEditAccess,
  changed: string[],
): string[] {
  switch (access) {
    case "full":
      return [];
    case "write":
      return changed.filter((field) => OWNER_FIELDS.has(field));
    case "progress":
      return changed.filter((field) => !PROGRESS_FIELDS.has(field));
    case "none":
      return changed;
  }
}
