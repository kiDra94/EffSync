/** What the school-organization use cases accept (the DTOs satisfy them). */
export interface ClassInput {
  name?: string;
  department_id?: number;
  head_teacher_id?: number;
  schedule_id?: number;
}

/** A department's fields. */
export interface DepartmentInput {
  name?: string;
}

/** A subject's fields. */
export interface SubjectInput {
  name?: string;
  short_name?: string;
}

/** A room's fields. */
export interface RoomInput {
  name?: string;
  type?: string;
  capacity?: number;
  building?: string;
}

/** A timetable's fields; the dates as ISO 8601. */
export interface ScheduleInput {
  name?: string;
  valid_from?: string;
  valid_to?: string;
}

/** A lesson's fields; the times as ISO 8601. */
export interface LessonSlotInput {
  schedule_id?: number;
  subject_id?: number;
  teacher_id?: number;
  room_id?: number;
  day_of_week?: number;
  lesson_number?: number;
  start_time?: string;
  end_time?: string;
}

/** #156 LE1: the rows a lesson slot points to. */
export type LessonSlotReference = "schedule" | "subject" | "room" | "teacher";

/** A new lesson slot: the schedule, day and lesson number are required. */
export type NewLessonSlot = LessonSlotInput & {
  schedule_id: number;
  day_of_week: number;
  lesson_number: number;
};
