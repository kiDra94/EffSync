import { INestApplication } from "@nestjs/common";
import { Test, TestingModule } from "@nestjs/testing";
import request from "supertest";
import { App } from "supertest/types";
import { AppModule } from "../src/app.module";
import { AuthService } from "../src/contexts/identity-access/application/auth.service";
import { PasswordResetService } from "../src/contexts/identity-access/application/password-reset.service";
import { SessionService } from "../src/contexts/identity-access/application/session.service";
import { PrismaService } from "../src/shared/infrastructure/prisma/prisma.service";
import { createTestApp } from "./setup/create-test-app";
import { withRefreshCookie } from "./setup/refresh-cookie";

// #174 SR7 (SECURITY_REVIEW.md Vuln 7, decision S2): registration stays
// open, so someone may register an account with another person's address.
// When the owner signs in with Google and the account gets linked by that
// address, the registrant's password, sessions and 2FA end with it.
describe("Security: linking Google to an account by e-mail (e2e)", () => {
  let app: INestApplication<App>;
  let prisma: PrismaService;

  const EMAIL = "neu.lehrerin@htl.at";
  const ATTACKERS_PASSWORD = "Attacker!1";
  const google = {
    googleId: "g-sr7-owner",
    email: EMAIL,
    emailVerified: true,
    firstname: "Nina",
    lastname: "Neubauer",
  };
  let userId: number;
  let attackersCookie: string;

  const http = () => request(app.getHttpServer());
  const login = (password: string) =>
    http().post("/api/auth/login").send({ identifier: "nneulehrer", password });
  const account = () =>
    prisma.users.findUniqueOrThrow({
      where: { user_id: userId },
      omit: { password_hash: false, google_id: false },
    });

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();
    app = await createTestApp(moduleFixture);
    prisma = app.get(PrismaService);

    // the attacker registers with the owner's address, signs in and turns
    // 2FA on, which would lock the owner's Google sign-in behind their code
    await http()
      .post("/api/auth/register")
      .send({
        username: "nneulehrer",
        email: EMAIL,
        password: ATTACKERS_PASSWORD,
        firstname: "Nina",
        lastname: "Neubauer",
      })
      .expect(201);
    userId = (
      await prisma.users.findUniqueOrThrow({
        where: { username: "nneulehrer" },
      })
    ).user_id;
    attackersCookie = (await app.get(SessionService).signIn(userId))
      .refreshToken;
    await prisma.user_two_factor.create({
      data: {
        user_id: userId,
        secret_encrypted: "attacker's secret",
        enabled_at: new Date(),
      },
    });

    // the owner signs in with Google (GoogleStrategy hands the profile over)
    await expect(
      app.get(AuthService).signInWithGoogle(google),
    ).resolves.toMatchObject({ userId });
  });

  afterAll(async () => {
    await app.close();
  });

  it("links the account and clears the registrant's password", async () => {
    expect(await account()).toMatchObject({
      google_id: "g-sr7-owner",
      password_hash: null,
    });

    await login(ATTACKERS_PASSWORD).expect(401);
  });

  it("ends the registrant's sessions", async () => {
    await withRefreshCookie(
      http().post("/api/auth/refresh"),
      attackersCookie,
    ).expect(401);
    expect(
      await prisma.refresh_tokens.count({
        where: { user_id: userId, revoked_at: null },
      }),
    ).toBe(0);
  });

  it("resets the registrant's 2FA", async () => {
    expect(
      await prisma.user_two_factor.findUnique({ where: { user_id: userId } }),
    ).toBeNull();
  });

  // the profile has no current password to ask for: the reset sets one
  it("lets the owner set a password through the reset, and Google keeps it", async () => {
    const token = await app.get(PasswordResetService).tokenFor(userId);
    await http()
      .post("/api/auth/set-new-password")
      .set("Authorization", `Bearer ${token}`)
      .send({ password: "OwnersPassword1" })
      .expect(201);
    await login("OwnersPassword1").expect(201);

    // signing in with Google again finds the link and leaves the password
    await app.get(AuthService).signInWithGoogle(google);
    expect((await account()).password_hash).not.toBeNull();
  });
});
