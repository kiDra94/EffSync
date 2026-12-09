import { PrismaUnitOfWork } from "../../../../shared/infrastructure/prisma/prisma-unit-of-work";
import { PrismaScheduleRepository } from "./prisma-schedule.repository";

// #153 FG1 (G4, decision P1): the week grid reads the schedule list, so every
// schedule read gives its slots the teacher's name
describe("PrismaScheduleRepository, the slots' teacher", () => {
  const teacherSelect = {
    select: {
      users_teachers_teacher_idTousers: {
        select: { firstname: true, lastname: true },
      },
    },
  };
  const schedule = {
    schedule_id: 1,
    name: "Stundenplan",
    classes: [],
    lesson_slots: [
      {
        slot_id: 7,
        teacher_id: 2,
        teachers: {
          users_teachers_teacher_idTousers: {
            firstname: "Anna",
            lastname: "Lehrerin",
          },
        },
      },
      { slot_id: 8, teacher_id: null, teachers: null },
    ],
  };
  const slots = [
    { slot_id: 7, teacher_id: 2, teacher_name: "Anna Lehrerin" },
    { slot_id: 8, teacher_id: null, teacher_name: null },
  ];

  let db: {
    schedules: {
      create: jest.Mock;
      findMany: jest.Mock;
      findUnique: jest.Mock;
      update: jest.Mock;
    };
  };
  let repository: PrismaScheduleRepository;
  const includeOf = (mock: jest.Mock) =>
    (mock.mock.calls[0] as [{ include: { lesson_slots: unknown } }])[0].include;

  beforeEach(() => {
    db = {
      schedules: {
        create: jest.fn().mockResolvedValue(schedule),
        findMany: jest.fn().mockResolvedValue([schedule]),
        findUnique: jest.fn().mockResolvedValue(schedule),
        update: jest.fn().mockResolvedValue(schedule),
      },
    };
    repository = new PrismaScheduleRepository({
      client: () => db,
    } as unknown as PrismaUnitOfWork);
  });

  it("names the teacher in the list's slots", async () => {
    const [found] = await repository.findAll();

    expect(includeOf(db.schedules.findMany).lesson_slots).toEqual({
      include: { teachers: teacherSelect },
    });
    expect(found.lesson_slots).toEqual(slots);
    expect(found.classes).toEqual([]);
  });

  it("names the teacher in the detail's slots", async () => {
    const found = await repository.findDetailed(1);

    expect(includeOf(db.schedules.findUnique).lesson_slots).toEqual({
      include: { teachers: teacherSelect },
    });
    expect(found?.lesson_slots).toEqual(slots);
  });

  it("gives null for a schedule that doesn't exist", async () => {
    db.schedules.findUnique.mockResolvedValue(null);
    expect(await repository.findDetailed(99)).toBeNull();
  });

  it("names the teacher in the answers of create and update", async () => {
    const data = { name: "Neu", valid_from: null, valid_to: null };
    expect((await repository.create(data)).lesson_slots).toEqual(slots);
    expect((await repository.update(1, data)).lesson_slots).toEqual(slots);
    expect(includeOf(db.schedules.create).lesson_slots).toEqual({
      include: { teachers: teacherSelect },
    });
  });
});
