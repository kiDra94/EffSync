import { INestApplication } from "@nestjs/common";
import { Test, TestingModule } from "@nestjs/testing";
import request from "supertest";
import { App } from "supertest/types";
import { AppModule } from "../src/app.module";
import { createTestApp } from "./setup/create-test-app";

// GOALS.md M36: school organization on the real API (T26, decisions D1, D2)
describe("School organization (e2e)", () => {
  let app: INestApplication<App>;
  let admin: string;
  let teacher: string;
  let student: string;

  const login = async (identifier: string) =>
    (
      (
        await request(app.getHttpServer())
          .post("/api/auth/login")
          .send({ identifier, password: "password123" })
          .expect(201)
      ).body as { token: string }
    ).token;
  const call = (
    method: "get" | "post" | "patch" | "put" | "delete",
    url: string,
    token: string,
    body?: object,
  ) => {
    const req = request(app.getHttpServer())
      [method](url)
      .set("Authorization", `Bearer ${token}`);
    return body ? req.send(body) : req;
  };

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();
    app = await createTestApp(moduleFixture);
    admin = await login("adminadmin");
    teacher = await login("alehrerin"); // user 2, head of 5AHITM
    student = await login("ffuchs");
  });

  afterAll(async () => {
    await app.close();
  });

  it("creates a class, assigns two students and a teacher and reads them back", async () => {
    const created = (
      await call("post", "/api/classes", admin, {
        name: "1AHIF",
        department_id: 1,
        schedule_id: 1,
      }).expect(201)
    ).body as { class_id: number };

    await call("put", `/api/classes/${created.class_id}/students`, admin, {
      student_ids: [7, 8],
    }).expect(200);
    await call("put", `/api/classes/${created.class_id}/teachers`, admin, {
      teacher_ids: [3],
    }).expect(200);

    const detail = (
      await call("get", `/api/classes/${created.class_id}`, teacher).expect(200)
    ).body as {
      name: string;
      department: { name: string } | null;
      students: { user_id: number; email?: string }[];
      teachers: { user_id: number }[];
      head_teacher: unknown;
    };
    expect(detail.name).toBe("1AHIF");
    expect(detail.department?.name).toBe("Informatik");
    expect(detail.students.map((s) => s.user_id).sort()).toEqual([7, 8]);
    expect(detail.students[0]).not.toHaveProperty("email");
    expect(detail.teachers.map((t) => t.user_id)).toEqual([3]);
    expect(detail.head_teacher).toBeNull();

    // the students moved: 5AHITM keeps the other three
    const old = (await call("get", "/api/classes/1", admin).expect(200))
      .body as { students: { user_id: number }[] };
    expect(old.students.map((s) => s.user_id).sort()).toEqual([4, 5, 6]);

    const list = (await call("get", "/api/classes", student).expect(200))
      .body as { class_id: number; student_count: number }[];
    expect(
      list.find((c) => c.class_id === created.class_id)?.student_count,
    ).toBe(2);

    // a teacher of another class may not change the membership (UC-20)
    await call("put", `/api/classes/${created.class_id}/students`, teacher, {
      student_ids: [4],
    }).expect(403);
    // the teacher of 5AHITM may change their own class
    await call("put", "/api/classes/1/teachers", teacher, {
      teacher_ids: [2, 3],
    }).expect(200);
    // and a student may change nothing
    await call("put", `/api/classes/${created.class_id}/teachers`, student, {
      teacher_ids: [2],
    }).expect(403);

    // review M36: a teacher of 5AHITM takes no student out of another class
    await call("put", "/api/classes/1/students", teacher, {
      student_ids: [4, 5, 6, 7],
    }).expect(403);

    // only users with a student or teacher profile can be assigned
    await call("put", `/api/classes/${created.class_id}/students`, admin, {
      student_ids: [1],
    }).expect(400);
  });

  it("lists the assignable students and teachers by name", async () => {
    const people = (
      await call("get", "/api/classes/assignable", teacher).expect(200)
    ).body as {
      students: { user_id: number; email?: string }[];
      teachers: { user_id: number }[];
    };
    expect(people.students.map((s) => s.user_id)).toEqual(
      expect.arrayContaining([4, 5, 6, 7, 8]),
    );
    expect(people.teachers.map((t) => t.user_id).sort()).toEqual([2, 3]);
    expect(people.students[0]).not.toHaveProperty("email");
    // review M36: not for students
    await call("get", "/api/classes/assignable", student).expect(403);
  });

  it("manages departments, subjects and rooms and refuses deleting one in use", async () => {
    const department = (
      await call("post", "/api/departments", admin, {
        name: "Elektronik",
      }).expect(201)
    ).body as { department_id: number };
    await call("patch", `/api/departments/${department.department_id}`, admin, {
      name: "Elektronik und Technische Informatik",
    }).expect(200);
    const departments = (
      await call("get", "/api/departments", student).expect(200)
    ).body as { name: string; class_count: number }[];
    expect(departments.map((d) => d.name)).toContain(
      "Elektronik und Technische Informatik",
    );
    await call(
      "delete",
      `/api/departments/${department.department_id}`,
      admin,
    ).expect(200);
    // Informatik still has 5AHITM
    await call("delete", "/api/departments/1", admin).expect(409);
    // review M36: the schedule of 5AHITM is in use too, and a name stays set
    await call("delete", "/api/schedules/1", admin).expect(409);
    await call("patch", "/api/departments/1", admin, { name: null }).expect(
      400,
    );

    const subject = (
      await call("post", "/api/subjects", admin, {
        name: "Physik",
        short_name: "PHY",
      }).expect(201)
    ).body as { subject_id: number; short_name: string };
    expect(subject.short_name).toBe("PHY");
    await call("delete", `/api/subjects/${subject.subject_id}`, admin).expect(
      200,
    );

    const room = (
      await call("post", "/api/rooms", admin, {
        name: "Physiksaal",
        capacity: 24,
      }).expect(201)
    ).body as { room_id: number };
    await call("get", `/api/rooms/${room.room_id}`, teacher).expect(200);
    // only manage_classes changes the school structure
    await call("post", "/api/rooms", teacher, { name: "X" }).expect(403);
    await call("delete", `/api/rooms/${room.room_id}`, admin).expect(200);
    await call("get", `/api/rooms/${room.room_id}`, admin).expect(404);
  });

  // M22 open item (1): a missing lesson slot is a 404, not a 500
  it("answers 404 for a missing lesson slot", async () => {
    await call("get", "/api/lesson-slots/9999", admin).expect(404);
    await call("patch", "/api/lesson-slots/9999", admin, {
      room_id: 1,
    }).expect(404);
    await call("delete", "/api/lesson-slots/9999", admin).expect(404);
  });

  // #147 FE7 (decision K2): each user's own lessons for the dashboard
  it("lists a teacher's and a student's own lessons, and none for others", async () => {
    const slot = (teacher_id: number, lesson_number: number) =>
      call("post", "/api/lesson-slots", admin, {
        schedule_id: 1,
        teacher_id,
        // the DTO counts Monday as 1 (1 to 7)
        day_of_week: 1,
        lesson_number,
        start_time: `1970-01-01T0${7 + lesson_number}:00:00.000Z`,
        end_time: `1970-01-01T0${7 + lesson_number}:50:00.000Z`,
      }).expect(201);
    const mine = (await slot(2, 1)).body as { slot_id: number };
    const other = (await slot(3, 2)).body as { slot_id: number };

    const teacherSlots = (
      await call("get", "/api/lesson-slots/mine", teacher).expect(200)
    ).body as {
      slot_id: number;
      class_name: string | null;
      teacher_name: string | null;
    }[];
    const ids = teacherSlots.map((s) => s.slot_id);
    expect(ids).toContain(mine.slot_id);
    expect(ids).not.toContain(other.slot_id);
    expect(
      teacherSlots.find((s) => s.slot_id === mine.slot_id)?.class_name,
    ).toContain("5AHITM"); // classes sharing the schedule are named too

    // ffuchs is in 5AHITM, whose schedule both slots belong to
    const studentSlots = (
      await call("get", "/api/lesson-slots/mine", student).expect(200)
    ).body as { slot_id: number; teacher_name: string | null }[];
    expect(studentSlots.map((s) => s.slot_id)).toEqual(
      expect.arrayContaining([mine.slot_id, other.slot_id]),
    );
    // #153 FG1 (G4): each lesson names its teacher
    const teacherOf = (id: number) =>
      studentSlots.find((s) => s.slot_id === id)?.teacher_name;
    expect(teacherOf(mine.slot_id)).toBe("Anna Lehrerin");
    expect(teacherOf(other.slot_id)).toBe("Peter Schmidt");

    // the admin is neither teacher nor student
    expect(
      (await call("get", "/api/lesson-slots/mine", admin).expect(200)).body,
    ).toEqual([]);

    await call("delete", `/api/lesson-slots/${mine.slot_id}`, admin).expect(
      200,
    );
    await call("delete", `/api/lesson-slots/${other.slot_id}`, admin).expect(
      200,
    );
  });

  // #153 FG1 (G4, decision P1): the week grid reads the schedule list
  it("names the teacher of every slot in the schedule list and detail", async () => {
    const created = (
      await call("post", "/api/lesson-slots", admin, {
        schedule_id: 1,
        teacher_id: 2,
        day_of_week: 2,
        lesson_number: 3,
        start_time: "1970-01-01T09:00:00.000Z",
        end_time: "1970-01-01T09:50:00.000Z",
      }).expect(201)
    ).body as { slot_id: number };
    const withoutTeacher = (
      await call("post", "/api/lesson-slots", admin, {
        schedule_id: 1,
        day_of_week: 2,
        lesson_number: 4,
      }).expect(201)
    ).body as { slot_id: number };
    type Slot = { slot_id: number; teacher_name: string | null };
    type Schedule = { schedule_id: number; lesson_slots: Slot[] };
    const teacherIn = (schedule: Schedule | undefined, id: number) =>
      schedule?.lesson_slots.find((s) => s.slot_id === id)?.teacher_name;

    // FG1 review: the slots go again even when a check fails
    try {
      const list = (await call("get", "/api/schedules", admin).expect(200))
        .body as Schedule[];
      const listed = list.find((s) => s.schedule_id === 1);
      expect(teacherIn(listed, created.slot_id)).toBe("Anna Lehrerin");
      expect(teacherIn(listed, withoutTeacher.slot_id)).toBeNull();

      const detail = (await call("get", "/api/schedules/1", admin).expect(200))
        .body as Schedule;
      expect(teacherIn(detail, created.slot_id)).toBe("Anna Lehrerin");

      // the nested teacher isn't sent along, in no slot of list or detail
      for (const slot of [
        ...list.flatMap((s) => s.lesson_slots),
        ...detail.lesson_slots,
      ]) {
        expect(slot).not.toHaveProperty("teachers");
      }
    } finally {
      for (const slot of [created, withoutTeacher]) {
        await call("delete", `/api/lesson-slots/${slot.slot_id}`, admin).expect(
          200,
        );
      }
    }
  });
});
