import {
  BadRequestException,
  ConflictException,
  NotFoundException,
} from "@nestjs/common";
import { PrismaService } from "../../../shared/infrastructure/prisma/prisma.service";
import { PrismaUnitOfWork } from "../../../shared/infrastructure/prisma/prisma-unit-of-work";
import { PrismaLessonSlotRepository } from "../infrastructure/persistence/prisma-lesson-slot.repository";
import { LessonSlotService } from "./lesson-slots.service";
import type { LessonSlotRepository } from "./ports/lesson-slot.repository";
import type { UnitOfWork } from "../../../shared/application/unit-of-work";

// runs the work as is, without a database transaction
const inline = {
  run: <T>(work: () => Promise<T>) => work(),
} as unknown as UnitOfWork;

describe("LessonSlotService", () => {
  const lessonSlots = {
    create: jest.fn(),
    findMany: jest.fn(),
    findUnique: jest.fn().mockResolvedValue({ slot_id: 4 }),
    update: jest.fn(),
    delete: jest.fn(),
  };
  const service = new LessonSlotService(
    new PrismaLessonSlotRepository(
      new PrismaUnitOfWork({
        lesson_slots: lessonSlots,
        // #156 LE1: the update checks that the new room exists
        rooms: { findUnique: jest.fn().mockResolvedValue({ room_id: 2 }) },
      } as unknown as PrismaService),
    ),
    inline,
  );

  // M36: a missing slot is a 404
  it("answers 404 for a missing slot", async () => {
    lessonSlots.findUnique.mockResolvedValueOnce(null);

    await expect(service.findOne(9)).rejects.toThrow(NotFoundException);
  });

  it("reads, changes and deletes a slot by its slot_id", async () => {
    await service.findOne(4);
    await service.update(4, { room_id: 2 });
    await service.remove(4);

    const where = { where: { slot_id: 4 } };
    expect(lessonSlots.findUnique).toHaveBeenCalledWith(where);
    expect(lessonSlots.update).toHaveBeenCalledWith({
      ...where,
      data: { room_id: 2 },
    });
    expect(lessonSlots.delete).toHaveBeenCalledWith(where);
  });

  // #147 FE7 (decision K2): the signed-in user's own lessons
  describe("findMine", () => {
    it("asks for the teacher's slots and the slots of the student's class schedule", async () => {
      lessonSlots.findMany.mockResolvedValueOnce([]);

      await service.findMine(4);

      const [query] = lessonSlots.findMany.mock.calls.at(-1) as [
        { where: unknown; orderBy: unknown },
      ];
      expect(query.where).toEqual({
        OR: [
          { teacher_id: 4 },
          {
            schedules: {
              classes: { some: { students: { some: { student_id: 4 } } } },
            },
          },
        ],
      });
      expect(query.orderBy).toEqual([
        { day_of_week: "asc" },
        { start_time: "asc" },
      ]);
    });

    it("names the subject, the room and the classes of each slot", async () => {
      lessonSlots.findMany.mockResolvedValueOnce([
        {
          slot_id: 7,
          day_of_week: 1,
          start_time: new Date("1970-01-01T08:00:00Z"),
          subjects: { name: "Mathematik" },
          rooms: { name: "Raum 2.14" },
          schedules: { classes: [{ name: "4AHIF" }, { name: "4BHIF" }] },
        },
        {
          slot_id: 8,
          day_of_week: 2,
          subjects: null,
          rooms: null,
          schedules: null,
        },
      ]);

      const [first, second] = await service.findMine(4);

      expect(first).toMatchObject({
        slot_id: 7,
        subject_name: "Mathematik",
        room_name: "Raum 2.14",
        class_name: "4AHIF, 4BHIF",
      });
      expect(first).not.toHaveProperty("subjects");
      expect(second).toMatchObject({
        slot_id: 8,
        subject_name: null,
        room_name: null,
        class_name: null,
      });
    });
  });

  // #156 LE1 (decision P1): no two lessons of a timetable at the same time
  describe("checks before a write", () => {
    const at = (clock: string) => `1970-01-01T${clock}:00.000Z`;
    const stored = (
      slot_id: number,
      lesson_number: number,
      start: string,
      end: string,
    ) => ({
      slot_id,
      schedule_id: 1,
      subject_id: null,
      teacher_id: null,
      room_id: 1,
      day_of_week: 1,
      lesson_number,
      start_time: new Date(at(start)),
      end_time: new Date(at(end)),
      created_at: null,
      updated_at: null,
    });
    const first = stored(1, 1, "08:00", "08:50");
    const second = stored(2, 2, "08:50", "09:40");
    let repo: {
      [K in keyof LessonSlotRepository]: jest.Mock;
    };
    let checked: LessonSlotService;
    const lesson = (lesson_number: number, start: string, end: string) => ({
      schedule_id: 1,
      day_of_week: 1,
      lesson_number,
      start_time: at(start),
      end_time: at(end),
    });

    beforeEach(() => {
      repo = {
        create: jest.fn().mockResolvedValue({ slot_id: 9 }),
        findAll: jest.fn(),
        findForUser: jest.fn(),
        findById: jest.fn((id: number) =>
          Promise.resolve(
            [first, second].find((s) => s.slot_id === id) ?? null,
          ),
        ),
        findOnDay: jest.fn().mockResolvedValue([first, second]),
        lockSchedule: jest.fn().mockResolvedValue(undefined),
        missingReferences: jest.fn().mockResolvedValue([]),
        update: jest.fn().mockResolvedValue(first),
        delete: jest.fn(),
      };
      checked = new LessonSlotService(
        repo as unknown as LessonSlotRepository,
        inline,
      );
    });

    it("adds a lesson after the day's last one", async () => {
      await checked.create(lesson(3, "09:40", "10:30"));

      expect(repo.findOnDay).toHaveBeenCalledWith(1, 1);
      expect(repo.create).toHaveBeenCalled();
    });

    // LE1 review: two writes at once can't both pass the check
    it("locks the timetable before it reads the day's lessons", async () => {
      await checked.create(lesson(3, "09:40", "10:30"));

      expect(repo.lockSchedule).toHaveBeenCalledWith(1);
      expect(repo.lockSchedule.mock.invocationCallOrder[0]).toBeLessThan(
        repo.findOnDay.mock.invocationCallOrder[0],
      );
    });

    it("leaves out a missing lesson number in the message", async () => {
      repo.findOnDay.mockResolvedValue([{ ...first, lesson_number: null }]);

      await expect(checked.create(lesson(3, "08:30", "09:00"))).rejects.toThrow(
        "mit einer Stunde (08:00–08:50)",
      );
    });

    it("refuses a lesson that overlaps in time, naming the other one", async () => {
      const write = checked.create(lesson(3, "08:30", "09:00"));

      await expect(write).rejects.toThrow(ConflictException);
      await expect(write).rejects.toThrow("1. Stunde (08:00–08:50)");
      expect(repo.create).not.toHaveBeenCalled();
    });

    it("refuses a second lesson with the same number", async () => {
      await expect(checked.create(lesson(2, "13:00", "13:50"))).rejects.toThrow(
        ConflictException,
      );
    });

    it("refuses an end that isn't after the start", async () => {
      await expect(checked.create(lesson(3, "10:00", "10:00"))).rejects.toThrow(
        BadRequestException,
      );
      expect(repo.findOnDay).not.toHaveBeenCalled();
    });

    it("refuses a subject, room, teacher or timetable that doesn't exist", async () => {
      repo.missingReferences.mockResolvedValue(["subject", "teacher"]);

      const write = checked.create({
        ...lesson(3, "09:40", "10:30"),
        subject_id: 99,
        teacher_id: 98,
      });

      await expect(write).rejects.toThrow(BadRequestException);
      await expect(write).rejects.toThrow("Fach 99 nicht gefunden");
      expect(repo.missingReferences).toHaveBeenCalledWith({
        schedule: 1,
        subject: 99,
        teacher: 98,
        room: undefined,
      });
    });

    it("lets an update keep its own place", async () => {
      await checked.update(1, { start_time: at("08:05") });

      expect(repo.update).toHaveBeenCalledWith(1, { start_time: at("08:05") });
    });

    it("checks an update with the stored day and times", async () => {
      // only the end changes: 08:00–09:00 now reaches into the 2nd lesson
      await expect(
        checked.update(1, { end_time: at("09:00") }),
      ).rejects.toThrow("2. Stunde (08:50–09:40)");
      // an end before the stored start
      await expect(
        checked.update(2, { end_time: at("08:40") }),
      ).rejects.toThrow(BadRequestException);
    });

    // LE1 review: null clears a field, so the check uses no start
    it("checks a cleared time as cleared", async () => {
      await checked.update(1, {
        start_time: null as unknown as string,
        end_time: at("07:30"),
      });

      expect(repo.update).toHaveBeenCalled();
    });

    // LE2 review: a change at the same time is seen after the lock
    it("locks the timetable before it reads the lesson it changes", async () => {
      await checked.update(1, { end_time: at("08:45") });

      expect(repo.lockSchedule).toHaveBeenCalledWith(1);
      const lockedAt = repo.lockSchedule.mock.invocationCallOrder[0];
      expect(
        repo.findById.mock.invocationCallOrder.some((n) => n > lockedAt),
      ).toBe(true);
    });

    it("locks both timetables of a move in id order", async () => {
      repo.missingReferences.mockResolvedValue([]);
      await checked.update(1, { schedule_id: 3, lesson_number: 5 });

      expect(repo.lockSchedule.mock.calls.slice(0, 2)).toEqual([[1], [3]]);
    });

    it("checks the day a lesson moves to", async () => {
      await checked.update(1, { day_of_week: 3 });

      expect(repo.findOnDay).toHaveBeenCalledWith(1, 3);
    });

    // LE1 review: a new room doesn't trip over an old overlap (R1)
    it("doesn't check the times when only the room changes", async () => {
      repo.findOnDay.mockResolvedValue([
        first,
        {
          ...second,
          slot_id: 3,
          lesson_number: 3,
          start_time: first.start_time,
        },
      ]);
      await checked.update(1, { room_id: 2 });

      expect(repo.findOnDay).not.toHaveBeenCalled();
      expect(repo.lockSchedule).not.toHaveBeenCalled();
      expect(repo.missingReferences).toHaveBeenCalledWith({
        schedule: undefined,
        subject: undefined,
        teacher: undefined,
        room: 2,
      });
      expect(repo.update).toHaveBeenCalledWith(1, { room_id: 2 });
    });
  });
});
