/**
 * Realtime events for tasks (port). RealtimeTaskEvents implements it on the
 * shared realtime transport (M20); the event names are the frontend's.
 */
export abstract class TaskRealtime {
  /** Tells the user's open pages that the task changed. */
  abstract emitTaskUpdated(userId: number, task: unknown): void;
  /** Tells the user's open pages that the task is locked, and why. */
  abstract emitTaskLocked(userId: number, taskId: number, reason: string): void;
}
