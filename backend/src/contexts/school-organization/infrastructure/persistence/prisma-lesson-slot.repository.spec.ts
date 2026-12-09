import { PrismaUnitOfWork } from "../../../../shared/infrastructure/prisma/prisma-unit-of-work";
import { PrismaLessonSlotRepository } from "./prisma-lesson-slot.repository";

// #153 FG1 (G4): the own lessons carry the teacher's name beside the room
describe("PrismaLessonSlotRepository.findForUser", () => {
  let db: { lesson_slots: { findMany: jest.Mock } };
  let repository: PrismaLessonSlotRepository;

  const row = (teachers: unknown) => ({
    slot_id: 7,
    teacher_id: 2,
    subjects: { name: "Mathematik" },
    rooms: { name: "E12" },
    schedules: { classes: [{ name: "5AHITM" }] },
    teachers,
  });

  beforeEach(() => {
    db = { lesson_slots: { findMany: jest.fn() } };
    repository = new PrismaLessonSlotRepository({
      client: () => db,
    } as unknown as PrismaUnitOfWork);
  });

  it("reads the teacher's first and last name with the slots", async () => {
    db.lesson_slots.findMany.mockResolvedValue([]);
    await repository.findForUser(2);

    const [{ include }] = db.lesson_slots.findMany.mock.calls[0] as [
      { include: Record<string, unknown> },
    ];
    expect(include.teachers).toEqual({
      select: {
        users_teachers_teacher_idTousers: {
          select: { firstname: true, lastname: true },
        },
      },
    });
  });

  it("maps the name to teacher_name, without the nested teacher", async () => {
    db.lesson_slots.findMany.mockResolvedValue([
      row({
        users_teachers_teacher_idTousers: {
          firstname: "Anna",
          lastname: "Lehrerin",
        },
      }),
    ]);

    const [slot] = await repository.findForUser(2);

    expect(slot).toEqual({
      slot_id: 7,
      teacher_id: 2,
      subject_name: "Mathematik",
      room_name: "E12",
      class_name: "5AHITM",
      teacher_name: "Anna Lehrerin",
    });
  });

  it("gives null for a slot without a teacher", async () => {
    db.lesson_slots.findMany.mockResolvedValue([row(null)]);

    const [slot] = await repository.findForUser(4);

    expect(slot.teacher_name).toBeNull();
  });
});
