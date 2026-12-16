import { INestApplication } from "@nestjs/common";
import { Test, TestingModule } from "@nestjs/testing";
import request from "supertest";
import { App } from "supertest/types";
import { AppModule } from "../src/app.module";
import { PrismaService } from "../src/shared/infrastructure/prisma/prisma.service";
import { createTestApp } from "./setup/create-test-app";

// #179 (finding 2, D6): the admin's account list says who has 2FA on, so the
// account card offers "2FA zurücksetzen" only then; it never carries the
// secret. The reset itself is DELETE /api/users/:id/two-factor (M32).
describe("2FA in the admin's account list (e2e)", () => {
  let app: INestApplication<App>;
  let prisma: PrismaService;
  let admin: string;
  let felixId: number;
  let lauraId: number;

  type Listed = { user_id: number; two_factor_enabled?: boolean };
  const list = async () =>
    request(app.getHttpServer())
      .get("/api/users")
      .set("Authorization", `Bearer ${admin}`)
      .expect(200);
  const entry = (body: Listed[], userId: number) =>
    body.find((user) => user.user_id === userId);

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();
    app = await createTestApp(moduleFixture);
    prisma = app.get(PrismaService);
    admin = (
      (
        await request(app.getHttpServer())
          .post("/api/auth/login")
          .send({ identifier: "adminadmin", password: "password123" })
          .expect(201)
      ).body as { token: string }
    ).token;
    felixId = (
      await prisma.users.findUniqueOrThrow({ where: { username: "ffuchs" } })
    ).user_id;
    lauraId = (
      await prisma.users.findUniqueOrThrow({ where: { username: "lgruber" } })
    ).user_id;
    // a 2FA that is set up, and one whose setup was never confirmed; the
    // secret is never read here
    await prisma.user_two_factor.create({
      data: { user_id: lauraId, secret_encrypted: "angefangen" },
    });
    await prisma.user_two_factor.create({
      data: {
        user_id: felixId,
        secret_encrypted: "geheim-verschluesselt",
        enabled_at: new Date(),
      },
    });
  });

  afterAll(async () => {
    await prisma.user_two_factor.deleteMany({
      where: { user_id: { in: [felixId, lauraId] } },
    });
    await app.close();
  });

  it("marks who has 2FA on, and carries no secret", async () => {
    const response = await list();
    const body = response.body as Listed[];

    expect(entry(body, felixId)?.two_factor_enabled).toBe(true);
    // a setup that was started but never confirmed is not on
    expect(entry(body, lauraId)?.two_factor_enabled).toBe(false);
    // everyone else as the database says (other suites may leave a 2FA on)
    const enabled = new Set(
      (
        await prisma.user_two_factor.findMany({
          where: { enabled_at: { not: null } },
        })
      ).map((row) => row.user_id),
    );
    expect(body.length).toBeGreaterThan(2);
    expect(body.map((user) => [user.user_id, user.two_factor_enabled])).toEqual(
      body.map((user) => [user.user_id, enabled.has(user.user_id)]),
    );
    expect(response.text).not.toContain("geheim-verschluesselt");
    expect(response.text).not.toContain("secret");
  });

  it("shows 2FA off after the admin's reset", async () => {
    await request(app.getHttpServer())
      .delete(`/api/users/${felixId}/two-factor`)
      .set("Authorization", `Bearer ${admin}`)
      .expect(204);

    expect(
      entry((await list()).body as Listed[], felixId)?.two_factor_enabled,
    ).toBe(false);
  });
});
