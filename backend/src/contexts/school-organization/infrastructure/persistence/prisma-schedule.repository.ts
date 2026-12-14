import { Injectable } from "@nestjs/common";
import { PrismaUnitOfWork } from "../../../../shared/infrastructure/prisma/prisma-unit-of-work";
import type { ScheduleRecord } from "../../application/ports/school-records";
import {
  type TeacherNames,
  WITH_TEACHER,
  withTeacherName,
} from "./slot-teacher";
import { deleteUnlessReferenced } from "./in-use";
import {
  ScheduleRepository,
  type ScheduleData,
} from "../../application/ports/schedule.repository";

// #153 FG1 (decision P1): the week grid reads the list, so every read names
// the slots' teachers
const SLOTS = { include: WITH_TEACHER } as const;
const WITH_CLASSES_AND_SLOTS = { classes: true, lesson_slots: SLOTS } as const;

/** The schedule with `teacher_name` on its slots instead of the nested teacher. */
function withTeacherNames<S extends { teachers: TeacherNames }, T>({
  lesson_slots,
  ...schedule
}: T & { lesson_slots: S[] }) {
  return {
    ...schedule,
    lesson_slots: lesson_slots.map((slot) => withTeacherName(slot)),
  };
}

/** Schedules on Prisma: the queries SchedulesService made before M22. */

/** A student in a schedule's classes: who it is, nothing more (#174 SR1). */
const STUDENT = {
  user_id: true,
  firstname: true,
  lastname: true,
  username: true,
} as const;
@Injectable()
export class PrismaScheduleRepository extends ScheduleRepository {
  constructor(private readonly unitOfWork: PrismaUnitOfWork) {
    super();
  }

  private get db() {
    return this.unitOfWork.client();
  }

  async create(data: ScheduleData) {
    return withTeacherNames(
      await this.db.schedules.create({
        data,
        include: WITH_CLASSES_AND_SLOTS,
      }),
    );
  }

  async findAll() {
    const schedules = await this.db.schedules.findMany({
      include: WITH_CLASSES_AND_SLOTS,
      orderBy: { created_at: "desc" },
    });
    return schedules.map((schedule) => withTeacherNames(schedule));
  }

  async findDetailed(scheduleId: number) {
    const schedule = await this.db.schedules.findUnique({
      where: { schedule_id: scheduleId },
      include: {
        // #174 SR1: the students' names only, never their e-mail or hash
        classes: {
          include: { students: { include: { users: { select: STUDENT } } } },
        },
        lesson_slots: SLOTS,
      },
    });
    return schedule && withTeacherNames(schedule);
  }

  findById(scheduleId: number) {
    return this.db.schedules.findUnique({
      where: { schedule_id: scheduleId },
    });
  }

  async update(scheduleId: number, data: ScheduleData) {
    return withTeacherNames(
      await this.db.schedules.update({
        where: { schedule_id: scheduleId },
        data: { ...data, updated_at: new Date() },
        include: WITH_CLASSES_AND_SLOTS,
      }),
    );
  }

  async delete(scheduleId: number) {
    let deleted: ScheduleRecord | null = null;
    const done = await deleteUnlessReferenced(async () => {
      deleted = await this.db.schedules.delete({
        where: { schedule_id: scheduleId },
      });
    });
    return done ? deleted : null;
  }

  countLessonSlots(scheduleId: number) {
    return this.db.lesson_slots.count({ where: { schedule_id: scheduleId } });
  }
}
