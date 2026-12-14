import { INestApplication } from "@nestjs/common";
import { Test, TestingModule } from "@nestjs/testing";
import { readdirSync, readFileSync } from "fs";
import { join } from "path";
import request from "supertest";
import { App } from "supertest/types";
import { AppModule } from "../src/app.module";
import { AuthService } from "../src/contexts/identity-access/application/auth.service";
import { EmailVerificationTokens } from "../src/contexts/identity-access/application/ports/email-verification-tokens";
import { PasswordResetService } from "../src/contexts/identity-access/application/password-reset.service";
import { SessionService } from "../src/contexts/identity-access/application/session.service";
import { PrismaService } from "../src/shared/infrastructure/prisma/prisma.service";
import { createTestApp } from "./setup/create-test-app";

// #174 SR10 (SECURITY_REVIEW.md L3, decision S8): registration answered 409
// for a taken e-mail, so it told anyone which addresses have an account.
// Now it answers the same in every case and the mail tells them apart; an
// account signs in once its address is confirmed. In the test environment
// the EmailService writes every mail as JSON into MAIL_OUTBOX_DIR.
interface OutboxMail {
  to: string;
  subject: string;
  html: string;
}

describe("Security: registration with e-mail confirmation (e2e)", () => {
  let app: INestApplication<App>;
  let prisma: PrismaService;
  const outbox = process.env.MAIL_OUTBOX_DIR as string;
  const newcomer = {
    username: "nneuling",
    email: "nina.neuling@student.htl.at",
    password: "Neuling123",
    firstname: "Nina",
    lastname: "Neuling",
  };
  let ownerEmail: string; // a seed account's address

  const http = () => request(app.getHttpServer());
  const register = (body: object) =>
    http().post("/api/auth/register").send(body);
  const login = (identifier: string, password: string) =>
    http().post("/api/auth/login").send({ identifier, password });
  const verify = (token: string) =>
    http().post("/api/auth/verify-email").send({ token });

  const mailsTo = (recipient: string): OutboxMail[] =>
    readdirSync(outbox)
      .sort()
      .map(
        (file) =>
          JSON.parse(readFileSync(join(outbox, file), "utf8")) as OutboxMail,
      )
      .filter((mail) => mail.to === recipient);
  // the mails are sent after the answer, so it doesn't depend on them
  const waitForMail = async (recipient: string, subject: RegExp) => {
    for (let attempt = 0; attempt < 50; attempt++) {
      const mail = mailsTo(recipient).find((m) => subject.test(m.subject));
      if (mail) return mail;
      await new Promise((resolve) => setTimeout(resolve, 100));
    }
    throw new Error(`no mail "${String(subject)}" to ${recipient}`);
  };
  const tokenFrom = (mail: OutboxMail) => {
    const match = /\/verify-email#token=([\w.-]+)/.exec(mail.html);
    if (!match) throw new Error("no confirmation link in the mail");
    return match[1];
  };
  const unconfirmedUser = (username: string) =>
    prisma.users.create({
      data: {
        username,
        email: `${username}@student.htl.at`,
        firstname: "Uwe",
        lastname: "Unbestaetigt",
        email_verified_at: null,
      },
    });

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();
    app = await createTestApp(moduleFixture);
    prisma = app.get(PrismaService);
    ownerEmail = (
      await prisma.users.findUniqueOrThrow({ where: { username: "dwolf" } })
    ).email;
  });

  afterAll(async () => {
    await app.close();
  });

  // register allows 3 requests a minute: the three cases below
  describe("POST /api/auth/register", () => {
    let freeAnswer: unknown;

    it("creates an unconfirmed Student account and mails the link", async () => {
      freeAnswer = (await register(newcomer).expect(202)).body;

      const user = await prisma.users.findUniqueOrThrow({
        where: { username: newcomer.username },
        include: { user_roles: { include: { roles: true } } },
      });
      expect(user.email_verified_at).toBeNull();
      expect(user.user_roles.map((r) => r.roles?.name)).toEqual(["Student"]);
      tokenFrom(await waitForMail(newcomer.email, /bestätigen/));
    });

    it("answers a taken e-mail the same, creates nothing and tells the owner", async () => {
      const answer = await register({
        ...newcomer,
        username: "nneuling2",
        email: ownerEmail.toUpperCase(),
      }).expect(202);

      expect(answer.body).toEqual(freeAnswer);
      expect(
        await prisma.users.findUnique({ where: { username: "nneuling2" } }),
      ).toBeNull();
      await waitForMail(ownerEmail, /bereits ein Konto/);
    });

    it("still refuses a taken username (usernames are visible in the app)", async () => {
      await register({ ...newcomer, email: "anders@student.htl.at" }).expect(
        409,
      );
    });
  });

  describe("confirming the address", () => {
    it("refuses the login of an unconfirmed account with its own code", async () => {
      const res = await login(newcomer.username, newcomer.password).expect(403);
      expect((res.body as { error: string }).error).toBe("EMAIL_NOT_VERIFIED");
    });

    it("refuses a token that isn't the account's confirmation link", async () => {
      const user = await prisma.users.findUniqueOrThrow({
        where: { username: newcomer.username },
      });
      // an access token of the account, and a reset token for it: no
      // confirmation tokens at all
      const access = (await app.get(SessionService).signIn(user.user_id)).access
        .token;
      const reset = await app.get(PasswordResetService).tokenFor(user.user_id);
      await verify(access).expect(401);
      await verify(reset).expect(401);
      // a confirmation link for another address (the account's address
      // changed, or the link was made for someone else)
      const elsewhere = app
        .get(EmailVerificationTokens)
        .sign(user.user_id, "jemand.anders@student.htl.at");
      await verify(elsewhere).expect(401);
      expect(
        (
          await prisma.users.findUniqueOrThrow({
            where: { username: newcomer.username },
          })
        ).email_verified_at,
      ).toBeNull();
    });

    it("confirms with the mailed link, and then the login works", async () => {
      const token = tokenFrom(await waitForMail(newcomer.email, /bestätigen/));
      await verify(token).expect(204);
      // a used link stays harmless
      await verify(token).expect(204);

      const user = await prisma.users.findUniqueOrThrow({
        where: { username: newcomer.username },
      });
      expect(user.email_verified_at).not.toBeNull();
      await login(newcomer.username, newcomer.password).expect(201);
    });
  });

  describe("other ways that prove the address", () => {
    it("a password reset confirms the account", async () => {
      const { user_id } = await unconfirmedUser("ureset10");
      const token = await app.get(PasswordResetService).tokenFor(user_id);
      await http()
        .post("/api/auth/set-new-password")
        .set("Authorization", `Bearer ${token}`)
        .send({ password: "Zurueck123" })
        .expect(201);

      const user = await prisma.users.findUniqueOrThrow({ where: { user_id } });
      expect(user.email_verified_at).not.toBeNull();
    });

    it("a Google sign-in linked by the address confirms it", async () => {
      const { user_id, email } = await unconfirmedUser("ugoogle10");
      await app.get(AuthService).signInWithGoogle({
        googleId: "g-sr10",
        email,
        emailVerified: true,
        firstname: "Uwe",
        lastname: "Unbestaetigt",
      });

      const user = await prisma.users.findUniqueOrThrow({ where: { user_id } });
      expect(user.email_verified_at).not.toBeNull();
    });

    it("accounts made another way count as confirmed", async () => {
      const made = await prisma.users.create({
        data: {
          username: "ubyadmin10",
          email: "ubyadmin10@student.htl.at",
          firstname: "Uwe",
          lastname: "Admin",
        },
      });
      expect(made.email_verified_at).not.toBeNull();
      // the seed's accounts (ids 1-8) were made the same way
      expect(
        await prisma.users.count({
          where: { user_id: { lte: 8 }, email_verified_at: null },
        }),
      ).toBe(0);
    });
  });
});
