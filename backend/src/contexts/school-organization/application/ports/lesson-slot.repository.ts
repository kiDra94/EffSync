import type { LessonSlotInput, NewLessonSlot } from "../school-inputs";
import type { LessonSlotRecord, MyLessonSlot } from "./school-records";

/** Lesson slots (port); the queries LessonSlotService made before M22. */
export abstract class LessonSlotRepository {
  abstract create(slot: NewLessonSlot): Promise<LessonSlotRecord>;
  abstract findAll(): Promise<LessonSlotRecord[]>;
  /** The slots a user teaches or (as a student) has through the class's schedule. */
  abstract findForUser(userId: number): Promise<MyLessonSlot[]>;
  abstract findById(slotId: number): Promise<LessonSlotRecord | null>;
  abstract update(
    slotId: number,
    slot: LessonSlotInput,
  ): Promise<LessonSlotRecord>;
  abstract delete(slotId: number): Promise<LessonSlotRecord>;
}
