import { INestApplication } from "@nestjs/common";
import { Test, TestingModule } from "@nestjs/testing";
import request from "supertest";
import { App } from "supertest/types";
import { AppModule } from "../src/app.module";
import { PrismaService } from "../src/shared/infrastructure/prisma/prisma.service";
import { createTestApp } from "./setup/create-test-app";

// #179 (finding 4, D4): a student's upload notifies the people who grade it,
// the staff among the task's creator, assignee and members, not every
// teacher and admin of the school; an upload without a task notifies nobody.
// Three uploads: the route allows five a minute.
describe("Upload notifications (e2e)", () => {
  let app: INestApplication<App>;
  let prisma: PrismaService;
  let student: string;
  const ids: Record<string, number> = {};
  const taskIds: number[] = [];
  const documentIds: number[] = [];
  let since: Date;

  const upload = async (name: string, taskId?: number) => {
    const call = request(app.getHttpServer())
      .post("/api/documents/upload")
      .set("Authorization", `Bearer ${student}`)
      .attach("file", Buffer.from("Abgabe"), {
        filename: name,
        contentType: "text/plain",
      });
    if (taskId) call.field("taskId", String(taskId));
    const response = await call.expect(201);
    documentIds.push((response.body as { document_id: number }).document_id);
  };
  // who got an upload notification since `since`, sorted
  const notified = async (name: string) =>
    (
      await prisma.notifications.findMany({
        where: {
          type: "document_uploaded",
          created_at: { gte: since },
          text: { contains: name },
        },
        select: { user_id: true },
      })
    )
      .map((n) => Number(n.user_id))
      .sort((a, b) => a - b);
  const task = async (title: string, memberNames: string[]) => {
    const created = await prisma.tasks.create({
      data: {
        title,
        created_by: ids.alehrerin,
        task_members: {
          create: memberNames.map((name) => ({ user_id: ids[name] })),
        },
      },
    });
    taskIds.push(created.task_id);
    return created.task_id;
  };

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();
    app = await createTestApp(moduleFixture);
    prisma = app.get(PrismaService);
    for (const username of [
      "adminadmin",
      "alehrerin",
      "pschmidt",
      "ffuchs",
      "lgruber",
    ]) {
      ids[username] = (
        await prisma.users.findUniqueOrThrow({ where: { username } })
      ).user_id;
    }
    student = (
      (
        await request(app.getHttpServer())
          .post("/api/auth/login")
          .send({ identifier: "ffuchs", password: "password123" })
          .expect(201)
      ).body as { token: string }
    ).token;
    // the database clock, as created_at is set by the database
    since = (
      await prisma.$queryRaw<{ now: Date }[]>`SELECT now()::timestamp AS now`
    )[0].now;
  });

  afterAll(async () => {
    await prisma.notifications.deleteMany({
      where: { type: "document_uploaded", created_at: { gte: since } },
    });
    await prisma.task_documents.deleteMany({
      where: { document_id: { in: documentIds } },
    });
    await prisma.documents.deleteMany({
      where: { document_id: { in: documentIds } },
    });
    await prisma.tasks.deleteMany({ where: { task_id: { in: taskIds } } });
    await app.close();
  });

  it("notifies the task's creator, and no other teacher or admin", async () => {
    const taskId = await task("Upload an Anna", ["ffuchs", "lgruber"]);
    await upload("an-anna.txt", taskId);

    expect(await notified("an-anna.txt")).toEqual([ids.alehrerin]);
  });

  it("notifies the staff among the task's members too, not the students", async () => {
    const taskId = await task("Upload an Anna und Peter", [
      "ffuchs",
      "lgruber",
      "pschmidt",
    ]);
    await upload("an-beide.txt", taskId);

    expect(await notified("an-beide.txt")).toEqual(
      [ids.alehrerin, ids.pschmidt].sort((a, b) => a - b),
    );
  });

  it("notifies nobody for an upload without a task", async () => {
    await upload("ohne-aufgabe.txt");

    expect(await notified("ohne-aufgabe.txt")).toEqual([]);
  });
});
