import { INestApplication } from "@nestjs/common";
import { Test, TestingModule } from "@nestjs/testing";
import request from "supertest";
import { App } from "supertest/types";
import { AppModule } from "../src/app.module";
import { PrismaService } from "../src/shared/infrastructure/prisma/prisma.service";
import { createTestApp } from "./setup/create-test-app";

// #174 SR1 (SECURITY_REVIEW.md Vuln 2): no answer carries a user's password
// hash or Google id; a student reads classmates without their e-mail.
describe("Security: user fields in answers (e2e)", () => {
  let app: INestApplication<App>;
  let student: string;
  let admin: string;

  // A bcrypt hash as the seed stores it ($2a$/$2b$/$2y$ and the cost).
  const BCRYPT = /\$2[aby]\$\d{2}\$/;

  const login = async (identifier: string) =>
    (
      (
        await request(app.getHttpServer())
          .post("/api/auth/login")
          .send({ identifier, password: "password123" })
          .expect(201)
      ).body as { token: string }
    ).token;
  const get = (url: string, token: string) =>
    request(app.getHttpServer())
      .get(url)
      .set("Authorization", `Bearer ${token}`);

  const expectNoSecrets = (url: string, text: string) => {
    expect({ url, hasHashKey: text.includes("password_hash") }).toEqual({
      url,
      hasHashKey: false,
    });
    expect({ url, hasBcrypt: BCRYPT.test(text) }).toEqual({
      url,
      hasBcrypt: false,
    });
    expect({ url, hasGoogleId: text.includes("google_id") }).toEqual({
      url,
      hasGoogleId: false,
    });
  };

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();
    app = await createTestApp(moduleFixture);
    student = await login("ffuchs"); // any student; schedule 1 is 5AHITM's
    admin = await login("adminadmin");
  });

  afterAll(async () => {
    await app.close();
  });

  it("a student reads a schedule's classmates without hash, Google id or e-mail", async () => {
    const res = await get("/api/schedules/1", student).expect(200);
    const body = res.body as {
      classes: {
        students: { users: Record<string, unknown> }[];
      }[];
    };

    // The attack needs students in the answer: the seed's class 5AHITM has
    // the five students 4-8 on schedule 1.
    const users = body.classes.flatMap((c) => c.students.map((s) => s.users));
    expect(users.map((u) => u.user_id).sort()).toEqual([4, 5, 6, 7, 8]);
    for (const user of users) {
      expect(Object.keys(user).sort()).toEqual(
        ["firstname", "lastname", "user_id", "username"].sort(),
      );
    }
    expectNoSecrets("/api/schedules/1", res.text);
  });

  it("the database client leaves out hash and Google id unless a query asks", async () => {
    const prisma = app.get(PrismaService);

    const row = await prisma.users.findUniqueOrThrow({
      where: { username: "ffuchs" },
    });
    expect(row.username).toBe("ffuchs");
    expect(row).not.toHaveProperty("password_hash");
    expect(row).not.toHaveProperty("google_id");

    // a nested include, the shape of the schedule leak
    const nested = await prisma.classes.findUniqueOrThrow({
      where: { class_id: 1 },
      include: { students: { include: { users: true } } },
    });
    expect(nested.students.length).toBeGreaterThan(0);
    for (const s of nested.students) {
      expect(s.users).not.toHaveProperty("password_hash");
      expect(s.users).not.toHaveProperty("google_id");
    }

    // the account's own queries still get them
    const own = await prisma.users.findUniqueOrThrow({
      where: { username: "ffuchs" },
      omit: { password_hash: false },
    });
    expect(own.password_hash).toMatch(BCRYPT);
  });

  it.each([
    "/api/schedules",
    "/api/schedules/1",
    "/api/classes",
    "/api/classes/1",
    "/api/users/for-chat",
    "/api/tasks",
    "/api/chat-rooms",
    "/api/documents",
    "/api/notifications",
    "/api/lesson-slots/mine",
  ])("a student's GET %s carries no hash or Google id", async (url) => {
    const res = await get(url, student).expect(200);
    expectNoSecrets(url, res.text);
  });

  it.each([
    "/api/users",
    "/api/users/7",
    "/api/users/profile",
    "/api/auth/profile",
    "/api/classes/1",
  ])("an admin's GET %s carries no hash or Google id either", async (url) => {
    const res = await get(url, admin).expect(200);
    expectNoSecrets(url, res.text);
  });
});
