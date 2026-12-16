import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import {
  clockOf,
  collisionOf,
  endsAfterStart,
  type SlotTimes,
} from "../domain/lesson-overlap";
import { UnitOfWork } from "../../../shared/application/unit-of-work";
import { LessonSlotRepository } from "./ports/lesson-slot.repository";
import type {
  LessonSlotInput,
  LessonSlotReference,
  NewLessonSlot,
} from "./school-inputs";

// #156 LE1: the German names of what a lesson points to (L4)
const REFERENCE_LABELS: Record<LessonSlotReference, string> = {
  schedule: "Stundenplan",
  subject: "Fach",
  room: "Raum",
  teacher: "Lehrkraft",
};
// the fields that place a lesson in the week (LE1 review: only these are
// checked for overlaps, so a new room doesn't trip over old data, R1)
const PLACEMENT = [
  "schedule_id",
  "day_of_week",
  "lesson_number",
  "start_time",
  "end_time",
] as const;

/**
 * The lessons of a timetable; a lesson may not overlap another one in the same
 * class, room or with the same teacher.
 */
@Injectable()
export class LessonSlotService {
  constructor(
    private readonly slots: LessonSlotRepository,
    private readonly unitOfWork: UnitOfWork,
  ) {}

  create(slot: NewLessonSlot) {
    // check and write in one transaction, under the timetable's lock
    return this.unitOfWork.run(async () => {
      await this.assertWritable(slot, {
        schedule_id: slot.schedule_id,
        day_of_week: slot.day_of_week,
        lesson_number: slot.lesson_number,
        start_time: slot.start_time ?? null,
        end_time: slot.end_time ?? null,
      });
      return this.slots.create(slot);
    });
  }

  findAll() {
    return this.slots.findAll();
  }

  /** #147 FE7 (decision K2): the signed-in user's own lessons. */
  findMine(userId: number) {
    return this.slots.findForUser(userId);
  }

  // M36 (open item of M22): a missing slot is a 404, not a 500 or an empty 200
  async findOne(id: number) {
    const slot = await this.slots.findById(id);
    if (!slot)
      throw new NotFoundException(`Unterrichtsstunde ${id} nicht gefunden`);
    return slot;
  }

  update(id: number, slot: LessonSlotInput) {
    return this.unitOfWork.run(async () => {
      const placed = PLACEMENT.some((key) => slot[key] !== undefined);
      let stored = await this.findOne(id);
      if (placed) {
        // LE2 review: lock the timetables first (in id order, so two moves
        // can't wait on each other), then read the lesson again, so a
        // change running at the same time is seen
        const ids = [stored.schedule_id, slot.schedule_id].filter(
          (value): value is number => typeof value === "number",
        );
        for (const scheduleId of [...new Set(ids)].sort((a, b) => a - b)) {
          await this.slots.lockSchedule(scheduleId);
        }
        stored = await this.findOne(id);
      }
      // the change on top of the stored lesson: a new end is checked against
      // the stored start, a move to another day against that day's lessons;
      // a field sent as null is cleared (LE1 review), one left out is kept
      const pick = <K extends (typeof PLACEMENT)[number]>(key: K) =>
        slot[key] !== undefined ? (slot[key] ?? null) : stored[key];
      await this.assertWritable(
        slot,
        placed
          ? {
              slot_id: id,
              schedule_id: pick("schedule_id"),
              day_of_week: pick("day_of_week"),
              lesson_number: pick("lesson_number"),
              start_time: pick("start_time"),
              end_time: pick("end_time"),
            }
          : null,
      );
      return this.slots.update(id, slot);
    });
  }

  async remove(id: number) {
    await this.findOne(id);
    return this.slots.delete(id);
  }

  /**
   * #156 LE1 (decision P1): what the write points to exists (400, not a 500
   * from the foreign key), the end is after the start (400), and no other
   * lesson of the timetable is at the same time or number that day (409).
   * Without `result` (nothing that places the lesson changes), only the
   * references are checked.
   */
  private async assertWritable(
    written: LessonSlotInput,
    result: (SlotTimes & { schedule_id: number | null }) | null,
  ) {
    const ids = {
      schedule: written.schedule_id,
      subject: written.subject_id,
      room: written.room_id,
      teacher: written.teacher_id,
    };
    const [missing] = await this.slots.missingReferences(ids);
    if (missing) {
      throw new BadRequestException(
        `${REFERENCE_LABELS[missing]} ${ids[missing]} nicht gefunden`,
      );
    }
    if (!result) return;
    if (!endsAfterStart(result)) {
      throw new BadRequestException(
        "Das Ende der Stunde muss nach ihrem Beginn liegen",
      );
    }
    if (!result.schedule_id || !result.day_of_week) return;
    await this.slots.lockSchedule(result.schedule_id);
    const other = collisionOf(
      result,
      await this.slots.findOnDay(result.schedule_id, result.day_of_week),
    );
    if (other) {
      const times =
        other.start_time && other.end_time
          ? ` (${clockOf(other.start_time)}–${clockOf(other.end_time)})`
          : "";
      // LE1 review: older rows may have no lesson number
      const which =
        other.lesson_number === null
          ? "einer Stunde"
          : `der ${other.lesson_number}. Stunde`;
      throw new ConflictException(
        `Überschneidet sich mit ${which}${times} an diesem Tag`,
      );
    }
  }
}
