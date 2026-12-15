import { INestApplication } from "@nestjs/common";
import { Test, TestingModule } from "@nestjs/testing";
import request from "supertest";
import { App } from "supertest/types";
import * as bcrypt from "bcrypt";
import { AppModule } from "../src/app.module";
import { PrismaService } from "../src/shared/infrastructure/prisma/prisma.service";
import { createTestApp } from "./setup/create-test-app";

// #179 (finding 1, D1): besides the limit per IP address, at most 5 failed
// sign-ins per account in 15 minutes; the sixth attempt is refused even with
// the right password, other accounts sign in as before. The IP limit is set
// high here, so only the account limit counts.
describe("Failed sign-ins per account (e2e)", () => {
  let app: INestApplication<App>;
  const before = process.env.AUTH_THROTTLE_LIMIT;
  // the other account is this file's own: a seed user's password may have
  // been changed by another suite (password-reset changes teder's)
  const other = { username: "lgrenze", password: "grenz-passwort" };

  const login = (identifier: string, password: string) =>
    request(app.getHttpServer())
      .post("/api/auth/login")
      .send({ identifier, password });

  beforeAll(async () => {
    process.env.AUTH_THROTTLE_LIMIT = "100";
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();
    app = await createTestApp(moduleFixture);
    await app.get(PrismaService).users.create({
      data: {
        firstname: "Lena",
        lastname: "Grenze",
        username: other.username,
        email: "lena.grenze@student.htl.at",
        password_hash: await bcrypt.hash(other.password, 4),
        user_roles: { create: { role_id: 2 } },
      },
    });
  });

  afterAll(async () => {
    const prisma = app.get(PrismaService);
    const own = { users: { username: other.username } };
    await prisma.user_roles.deleteMany({ where: own });
    await prisma.users.deleteMany({ where: { username: other.username } });
    await app.close();
    if (before === undefined) delete process.env.AUTH_THROTTLE_LIMIT;
    else process.env.AUTH_THROTTLE_LIMIT = before;
  });

  it("locks an account after five failures, by username or e-mail, and not the others", async () => {
    for (const identifier of [
      "dwolf",
      "dwolf",
      "dwolf",
      "david@student.htl.at",
      "dwolf",
    ]) {
      await login(identifier, "falsch123").expect(401);
    }

    const locked = await login("dwolf", "password123").expect(429);
    expect(locked.body).toMatchObject({
      error: "ACCOUNT_LOCKED",
      message:
        "Zu viele Fehlversuche für dieses Konto. Bitte warte 15 Minuten.",
    });
    await login("david@student.htl.at", "password123").expect(429);

    // another account from the same address is not affected
    await login(other.username, other.password).expect(201);
  });

  it("answers an unknown name the same way, so the lock reveals no account", async () => {
    for (let attempt = 0; attempt < 5; attempt++) {
      await login("niemand", "falsch123").expect(401);
    }
    const locked = await login("niemand", "falsch123").expect(429);
    expect(locked.body).toMatchObject({ error: "ACCOUNT_LOCKED" });
  });
});
