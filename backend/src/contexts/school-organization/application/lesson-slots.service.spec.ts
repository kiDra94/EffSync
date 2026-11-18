import { NotFoundException } from "@nestjs/common";
import { PrismaService } from "../../../shared/infrastructure/prisma/prisma.service";
import { PrismaUnitOfWork } from "../../../shared/infrastructure/prisma/prisma-unit-of-work";
import { PrismaLessonSlotRepository } from "../infrastructure/persistence/prisma-lesson-slot.repository";
import { LessonSlotService } from "./lesson-slots.service";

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
      } as unknown as PrismaService),
    ),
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
});
