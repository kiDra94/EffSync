import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@prisma/client";
import { Pool } from "pg";
import { bootstrapBaseData } from "./contexts/identity-access/infrastructure/bootstrap/base-data";
import { readInitialSuperuser } from "./contexts/identity-access/infrastructure/bootstrap/initial-superuser";

/**
 * `node dist/src/bootstrap` (#173, DOCKER_GOALS.md D4): the backend container
 * runs it after `prisma migrate deploy` and before the app. It writes the
 * roles, the permissions and the first Superuser of a production database;
 * the dev seed is for development only, as it deletes everything first.
 */
async function main() {
  const superuser = readInitialSuperuser(process.env);
  const pool = new Pool({ connectionString: process.env.DATABASE_URL });
  const db = new PrismaClient({
    adapter: new PrismaPg(pool, { disposeExternalPool: true }),
  });
  try {
    const report = await bootstrapBaseData(db, superuser);
    const list = (names: string[]) =>
      names.length ? names.join(", ") : "none";
    console.log(
      `Bootstrap: permissions created: ${list(report.permissionsCreated)}`,
    );
    console.log(`Bootstrap: roles created: ${list(report.rolesCreated)}`);
    if (report.superuser === "created") {
      console.log(
        `Bootstrap: Superuser "${superuser!.username}" created; change the password after the first sign-in and remove INITIAL_SUPERUSER_PASSWORD from the .env file`,
      );
    } else if (report.superuser === "not-configured") {
      console.warn(
        "Bootstrap: there is no Superuser yet; set INITIAL_SUPERUSER_USERNAME, _EMAIL and _PASSWORD and restart",
      );
    }
  } finally {
    await db.$disconnect();
  }
}

main().catch((error: unknown) => {
  console.error(
    "Bootstrap failed:",
    error instanceof Error ? error.message : error,
  );
  process.exit(1);
});
