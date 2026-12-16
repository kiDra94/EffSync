import { Injectable } from "@nestjs/common";
import { PrismaUnitOfWork } from "../../../../shared/infrastructure/prisma/prisma-unit-of-work";
import { LessonSlotRepository } from "../../application/ports/lesson-slot.repository";
import type {
  LessonSlotInput,
  LessonSlotReference,
  NewLessonSlot,
} from "../../application/school-inputs";
import { WITH_TEACHER, withTeacherName } from "./slot-teacher";

/** Lesson slots on Prisma: the queries LessonSlotService made before M22. */
@Injectable()
export class PrismaLessonSlotRepository extends LessonSlotRepository {
  constructor(private readonly unitOfWork: PrismaUnitOfWork) {
    super();
  }

  private get db() {
    return this.unitOfWork.client();
  }

  create(slot: NewLessonSlot) {
    return this.db.lesson_slots.create({ data: slot });
  }

  findAll() {
    return this.db.lesson_slots.findMany();
  }

  // #147 FE7 (decision K2): teacher_id and student_id are the users' ids
  async findForUser(userId: number) {
    const rows = await this.db.lesson_slots.findMany({
      where: {
        OR: [
          { teacher_id: userId },
          {
            schedules: {
              classes: { some: { students: { some: { student_id: userId } } } },
            },
          },
        ],
      },
      include: {
        subjects: { select: { name: true } },
        rooms: { select: { name: true } },
        schedules: { select: { classes: { select: { name: true } } } },
        ...WITH_TEACHER,
      },
      orderBy: [{ day_of_week: "asc" }, { start_time: "asc" }],
    });
    return rows.map(({ subjects, rooms, schedules, ...slot }) => ({
      ...withTeacherName(slot),
      subject_name: subjects?.name ?? null,
      room_name: rooms?.name ?? null,
      class_name:
        schedules?.classes
          .map((c) => c.name)
          .filter(Boolean)
          .join(", ") || null,
    }));
  }

  findById(slotId: number) {
    return this.db.lesson_slots.findUnique({ where: { slot_id: slotId } });
  }

  findOnDay(scheduleId: number, dayOfWeek: number) {
    return this.db.lesson_slots.findMany({
      where: { schedule_id: scheduleId, day_of_week: dayOfWeek },
    });
  }

  async lockSchedule(scheduleId: number) {
    await this.db
      .$queryRaw`SELECT 1 FROM "schedules" WHERE "schedule_id" = ${scheduleId} FOR UPDATE`;
  }

  async missingReferences(ids: Partial<Record<LessonSlotReference, number>>) {
    const exists: Record<
      LessonSlotReference,
      (id: number) => Promise<unknown>
    > = {
      schedule: (id) =>
        this.db.schedules.findUnique({
          where: { schedule_id: id },
          select: { schedule_id: true },
        }),
      subject: (id) =>
        this.db.subjects.findUnique({
          where: { subject_id: id },
          select: { subject_id: true },
        }),
      room: (id) =>
        this.db.rooms.findUnique({
          where: { room_id: id },
          select: { room_id: true },
        }),
      // a lesson's teacher is a row of teachers, not just any user
      teacher: (id) =>
        this.db.teachers.findUnique({
          where: { teacher_id: id },
          select: { teacher_id: true },
        }),
    };
    const given = (Object.keys(exists) as LessonSlotReference[]).filter(
      (key) => ids[key] !== undefined && ids[key] !== null,
    );
    const found = await Promise.all(
      given.map((key) => exists[key](ids[key] as number)),
    );
    return given.filter((_, i) => !found[i]);
  }

  update(slotId: number, slot: LessonSlotInput) {
    return this.db.lesson_slots.update({
      where: { slot_id: slotId },
      data: slot,
    });
  }

  delete(slotId: number) {
    return this.db.lesson_slots.delete({ where: { slot_id: slotId } });
  }
}
