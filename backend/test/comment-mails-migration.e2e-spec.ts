import { INestApplication } from "@nestjs/common";
import { Test, TestingModule } from "@nestjs/testing";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { App } from "supertest/types";
import { AppModule } from "../src/app.module";
import { PrismaService } from "../src/shared/infrastructure/prisma/prisma.service";
import { createTestApp } from "./setup/create-test-app";

// #161 (P1, P3, P4): the migration turns comment mails and old digest
// opt-ins off for everyone, moves "monthly" to "weekly" and adds
// last_digest_at. The global setup
// applies all migrations to an empty database, so this test runs the
// migration's UPDATE statements on preferences it sets itself; the e2e
// suites run one at a time (maxWorkers: 1) and set their own preferences.
const MIGRATION = join(
  __dirname,
  "../prisma/migrations/20261210130000_comment_mails_and_digest/migration.sql",
);

describe("Migration: comment mails off, no monthly digest (e2e)", () => {
  let app: INestApplication<App>;
  let prisma: PrismaService;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();
    app = await createTestApp(moduleFixture);
    prisma = app.get(PrismaService);
  });

  afterAll(async () => {
    await app.close();
  });

  const updates = () =>
    readFileSync(MIGRATION, "utf8")
      .replace(/--.*$/gm, "")
      .split(";")
      .map((statement) => statement.trim())
      .filter((statement) => statement.startsWith("UPDATE"));

  it("turns comment mails and the digest off and moves monthly to weekly, nothing else", async () => {
    const [anna, peter] = await Promise.all(
      ["alehrerin", "pschmidt"].map((username) =>
        prisma.users.findUniqueOrThrow({ where: { username } }),
      ),
    );
    const set = (user_id: number, data: object) =>
      prisma.email_preferences.upsert({
        where: { user_id },
        create: { user_id, ...data },
        update: data,
      });
    await set(anna.user_id, {
      email_on_comment: true,
      email_on_mention: true,
      email_digest: true,
      digest_frequency: "monthly",
    });
    await set(peter.user_id, {
      email_on_comment: true,
      digest_frequency: "daily",
    });

    expect(updates()).toHaveLength(2);
    for (const statement of updates()) {
      await prisma.$executeRawUnsafe(statement);
    }

    const after = (user_id: number) =>
      prisma.email_preferences.findUniqueOrThrow({ where: { user_id } });
    // the digest was hidden as long as the comment mails, so it is off too
    expect(await after(anna.user_id)).toMatchObject({
      email_on_comment: false,
      email_on_mention: true,
      email_digest: false,
      digest_frequency: "weekly",
    });
    expect(await after(peter.user_id)).toMatchObject({
      email_on_comment: false,
      digest_frequency: "daily",
    });
  });

  it("starts new preferences with comment mails off", async () => {
    const user = await prisma.users.findUniqueOrThrow({
      where: { username: "teder" },
    });
    await prisma.email_preferences.deleteMany({
      where: { user_id: user.user_id },
    });

    const [created] = await prisma.$queryRaw<{ email_on_comment: boolean }[]>`
      INSERT INTO "email_preferences" ("user_id") VALUES (${user.user_id})
      RETURNING "email_on_comment"`;

    expect(created.email_on_comment).toBe(false);
  });
});
