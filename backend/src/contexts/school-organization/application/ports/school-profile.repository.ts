/**
 * The student and teacher profiles of a user and a teacher's assignments
 * (port; Prisma in infrastructure), for an account deletion.
 */
export abstract class SchoolProfileRepository {
  /** Locks the teacher row until the unit of work ends. */
  abstract lockTeacher(userId: number): Promise<void>;
  /** Classes headed, classes taught and lesson slots of the teacher. */
  abstract countTeacherAssignments(userId: number): Promise<number>;
  /** Takes the user off as supervisor of every teacher. */
  abstract clearSupervisor(userId: number): Promise<void>;
  /** Deletes the user's student and teacher profiles. */
  abstract deleteProfiles(userId: number): Promise<void>;
}
