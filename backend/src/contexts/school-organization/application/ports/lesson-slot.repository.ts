import type {
  LessonSlotInput,
  LessonSlotReference,
  NewLessonSlot,
} from "../school-inputs";
import type { LessonSlotRecord, MyLessonSlot } from "./school-records";

/** Lesson slots (port); the queries LessonSlotService made before M22. */
export abstract class LessonSlotRepository {
  abstract create(slot: NewLessonSlot): Promise<LessonSlotRecord>;
  abstract findAll(): Promise<LessonSlotRecord[]>;
  /** The slots a user teaches or (as a student) has through the class's schedule. */
  abstract findForUser(userId: number): Promise<MyLessonSlot[]>;
  abstract findById(slotId: number): Promise<LessonSlotRecord | null>;
  /** #156 LE1: a timetable's lessons on one weekday (1 = Monday). */
  abstract findOnDay(
    scheduleId: number,
    dayOfWeek: number,
  ): Promise<LessonSlotRecord[]>;
  /**
   * #156 LE1 review: in a transaction, waits for other writes to the
   * timetable's lessons, so two at once can't both pass the overlap check.
   */
  abstract lockSchedule(scheduleId: number): Promise<void>;
  /** #156 LE1: which of the given ids point to no row. */
  abstract missingReferences(
    ids: Partial<Record<LessonSlotReference, number>>,
  ): Promise<LessonSlotReference[]>;
  abstract update(
    slotId: number,
    slot: LessonSlotInput,
  ): Promise<LessonSlotRecord>;
  abstract delete(slotId: number): Promise<LessonSlotRecord>;
}
