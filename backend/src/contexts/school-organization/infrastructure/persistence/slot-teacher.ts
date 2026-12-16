import type { SlotWithTeacher } from "../../application/ports/school-records";

/**
 * #153 FG1 (G4): a lesson slot's teacher, read with the slot. teacher_id is
 * the user's id (decision K2), the name is on the user.
 */
export const WITH_TEACHER = {
  teachers: {
    select: {
      users_teachers_teacher_idTousers: {
        select: { firstname: true, lastname: true },
      },
    },
  },
} as const;

/** The teacher's names as WITH_TEACHER reads them; null without a teacher. */
export type TeacherNames = {
  users_teachers_teacher_idTousers: {
    firstname: string | null;
    lastname: string | null;
  };
} | null;

/** The slot with `teacher_name` ("Vorname Nachname", null without a teacher). */
export function withTeacherName<T extends { teachers: TeacherNames }>({
  teachers,
  ...slot
}: T): Omit<T, "teachers"> & Pick<SlotWithTeacher, "teacher_name"> {
  const user = teachers?.users_teachers_teacher_idTousers;
  const name = [user?.firstname, user?.lastname].filter(Boolean).join(" ");
  return { ...slot, teacher_name: name || null };
}
