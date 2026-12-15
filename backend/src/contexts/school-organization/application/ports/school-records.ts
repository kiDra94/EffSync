/** Row shapes of the school-organization ports (Prisma types, type-only, G1). */
import type { Prisma } from "@prisma/client";

/** A timetable's row. */
export type ScheduleRecord = Prisma.schedulesGetPayload<object>;
/** #153 FG1 (G4): a lesson slot with its teacher's name (null without one). */
export type SlotWithTeacher = LessonSlotRecord & {
  teacher_name: string | null;
};
/** A timetable with its classes and lessons. */
export type ScheduleWithClassesAndSlots = Prisma.schedulesGetPayload<{
  include: { classes: true };
}> & { lesson_slots: SlotWithTeacher[] };
/** A timetable with its classes, their students, and its lessons. */
export type ScheduleDetails = Prisma.schedulesGetPayload<{
  include: {
    classes: {
      include: {
        students: {
          include: {
            users: {
              select: {
                user_id: true;
                firstname: true;
                lastname: true;
                username: true;
              };
            };
          };
        };
      };
    };
  };
}> & { lesson_slots: SlotWithTeacher[] };
/** A lesson's row. */
export type LessonSlotRecord = Prisma.lesson_slotsGetPayload<object>;

/**
 * #147 FE7 (decision K2): one of the user's own lessons, with the names the
 * dashboard shows (null where the slot has none).
 */
export type MyLessonSlot = SlotWithTeacher & {
  subject_name: string | null;
  room_name: string | null;
  class_name: string | null;
};
/** A class's row. */
export type ClassRecord = Prisma.classesGetPayload<object>;
/** A department's row. */
export type DepartmentRecord = Prisma.departmentsGetPayload<object>;
/** A subject's row. */
export type SubjectRecord = Prisma.subjectsGetPayload<object>;
/** A room's row. */
export type RoomRecord = Prisma.roomsGetPayload<object>;

/** A student or teacher as the school views show them: the name, no e-mail. */
export interface Person {
  user_id: number;
  firstname: string;
  lastname: string;
  username: string;
}

/** A class in the list (M36). */
export interface ClassSummary {
  class_id: number;
  name: string | null;
  department_id: number | null;
  head_teacher_id: number | null;
  schedule_id: number | null;
  department: { department_id: number; name: string | null } | null;
  head_teacher: Person | null;
  student_count: number;
  teacher_count: number;
}

/** A class with its members (decision D2). */
export interface ClassDetails extends Omit<
  ClassSummary,
  "student_count" | "teacher_count"
> {
  schedule: {
    schedule_id: number;
    name: string | null;
    valid_from: Date | null;
    valid_to: Date | null;
  } | null;
  students: Person[];
  teachers: Person[];
}

/** Who can be assigned to a class: the users with a student or teacher profile. */
export interface AssignablePeople {
  students: (Person & { class_id: number | null })[];
  teachers: Person[];
}

/** A department with its number of classes. */
export type DepartmentWithCount = DepartmentRecord & { class_count: number };
