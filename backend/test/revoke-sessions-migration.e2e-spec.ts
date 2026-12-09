import { INestApplication } from "@nestjs/common";
import { Test, TestingModule } from "@nestjs/testing";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { App } from "supertest/types";
import { AppModule } from "../src/app.module";
import { PrismaService } from "../src/shared/infrastructure/prisma/prisma.service";
import { createTestApp } from "./setup/create-test-app";

// #149 CK4 (decision P4): browsers from before the cookie still hold their
// refresh token in localStorage; the deploy's migration revokes every active
// session, so those copies are useless. The global setup applies all
// migrations to an empty database, so this test runs the migration's SQL on
// sessions it creates itself. The SQL revokes every active session in the
// test database, which is safe because the e2e suites run one at a time
// (maxWorkers: 1 in jest-e2e.json) and share no sessions.
const MIGRATION = join(
  __dirname,
  "../prisma/migrations/20261209100000_revoke_sessions_for_cookie/migration.sql",
);

describe("Migration: revoke the sessions from before the cookie (e2e)", () => {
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
    await prisma.refresh_tokens.deleteMany({
      where: { token_hash: { startsWith: "migration-test-" } },
    });
    await app.close();
  });

  it("revokes active sessions and leaves revoked ones as they were", async () => {
    const user = await prisma.users.findFirstOrThrow({
      where: { username: "alehrerin" },
    });
    const expires = new Date(Date.now() + 24 * 60 * 60 * 1000);
    const earlier = new Date("2026-12-01T10:00:00.000Z");
    await prisma.refresh_tokens.createMany({
      data: [
        {
          user_id: user.user_id,
          token_hash: "migration-test-active",
          expires_at: expires,
        },
        {
          user_id: user.user_id,
          token_hash: "migration-test-revoked",
          expires_at: expires,
          revoked_at: earlier,
        },
      ],
    });

    await prisma.$executeRawUnsafe(readFileSync(MIGRATION, "utf8"));

    const byHash = async (token_hash: string) =>
      prisma.refresh_tokens.findUniqueOrThrow({ where: { token_hash } });
    expect((await byHash("migration-test-active")).revoked_at).toEqual(
      expect.any(Date),
    );
    expect((await byHash("migration-test-revoked")).revoked_at).toEqual(
      earlier,
    );
  });
});
