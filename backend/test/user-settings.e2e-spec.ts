import { INestApplication } from "@nestjs/common";
import { Test, TestingModule } from "@nestjs/testing";
import * as bcrypt from "bcrypt";
import request from "supertest";
import { App } from "supertest/types";
import { AppModule } from "../src/app.module";
import { PrismaService } from "../src/shared/infrastructure/prisma/prisma.service";
import { createTestApp } from "./setup/create-test-app";

// GOALS.md M25 (T68, decision Q8f): the theme is stored per user, so a
// second session (another browser, another device) gets it back.
// #147 FE4 (decision L2): the language too, null until the user chooses
describe("User settings (e2e)", () => {
  let app: INestApplication<App>;
  let firstSession: string;
  let secondSession: string;

  const login = async () =>
    (
      (
        await request(app.getHttpServer())
          .post("/api/auth/login")
          .send({ identifier: "tthema", password: "password123" })
          .expect(201)
      ).body as { token: string }
    ).token;
  const settings = (token: string) =>
    request(app.getHttpServer())
      .get("/api/users/me/settings")
      .set("Authorization", `Bearer ${token}`);
  const save = (token: string, body: object) =>
    request(app.getHttpServer())
      .patch("/api/users/me/settings")
      .set("Authorization", `Bearer ${token}`)
      .send(body);

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();
    app = await createTestApp(moduleFixture);
    await app.get(PrismaService).users.create({
      data: {
        firstname: "Theo",
        lastname: "Thema",
        username: "tthema",
        email: "theo.thema@student.htl.at",
        password_hash: await bcrypt.hash("password123", 4),
        user_roles: { create: { role_id: 2 } },
      },
    });
    firstSession = await login();
    secondSession = await login();
  });

  afterAll(async () => {
    await app.close();
  });

  // #147 FE16 (decision K15): the calendar settings, with their defaults
  const CALENDAR = {
    calendar_hide_completed: false,
    calendar_only_mine: false,
    calendar_show_lessons: true,
    calendar_day_start: 7,
  };

  it("starts with the light theme and no language chosen", async () => {
    expect((await settings(firstSession).expect(200)).body).toEqual({
      theme: "light",
      language: null,
      ...CALENDAR,
    });
  });

  it("returns a theme set in one session to the user's other session", async () => {
    expect(
      (await save(firstSession, { theme: "dark" }).expect(200)).body,
    ).toEqual({
      theme: "dark",
      language: null,
      ...CALENDAR,
    });

    expect((await settings(secondSession).expect(200)).body).toEqual({
      theme: "dark",
      language: null,
      ...CALENDAR,
    });
  });

  it("takes light, dark and system only, and only for the signed-in user", async () => {
    await save(secondSession, { theme: "system" }).expect(200);
    await save(secondSession, { theme: "blue" }).expect(400);
    await save(secondSession, { theme: "dark", user_id: 1 }).expect(400);
    await request(app.getHttpServer())
      .get("/api/users/me/settings")
      .expect(401);
  });

  it("stores the language independently of the theme", async () => {
    await save(firstSession, { theme: "dark" }).expect(200);
    expect(
      (await save(firstSession, { language: "en" }).expect(200)).body,
    ).toEqual({ theme: "dark", language: "en", ...CALENDAR });
    expect(
      (await save(secondSession, { theme: "light" }).expect(200)).body,
    ).toEqual({ theme: "light", language: "en", ...CALENDAR });
    expect((await settings(firstSession).expect(200)).body).toEqual({
      theme: "light",
      language: "en",
      ...CALENDAR,
    });
  });

  it("takes de and en only", async () => {
    await save(firstSession, { language: "fr" }).expect(400);
    await save(firstSession, { language: "" }).expect(400);
    // null is no language either (and no theme): 400, not a database error
    await save(firstSession, { language: null }).expect(400);
    await save(firstSession, { theme: null }).expect(400);
  });

  it("stores the calendar settings and takes valid values only (K15)", async () => {
    const saved = (
      await save(firstSession, {
        calendar_hide_completed: true,
        calendar_only_mine: true,
        calendar_show_lessons: false,
        calendar_day_start: 8,
      }).expect(200)
    ).body as Record<string, unknown>;
    expect(saved).toMatchObject({
      calendar_hide_completed: true,
      calendar_only_mine: true,
      calendar_show_lessons: false,
      calendar_day_start: 8,
    });
    expect((await settings(secondSession).expect(200)).body).toMatchObject({
      calendar_day_start: 8,
    });
    await save(firstSession, { calendar_day_start: 13 }).expect(400);
    await save(firstSession, { calendar_day_start: -1 }).expect(400);
    await save(firstSession, { calendar_day_start: 7.5 }).expect(400);
    await save(firstSession, { calendar_hide_completed: "ja" }).expect(400);
    await save(firstSession, { calendar_only_mine: null }).expect(400);
  });
});
