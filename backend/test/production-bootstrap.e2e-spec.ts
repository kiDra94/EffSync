import { execSync } from "child_process";
import { resolve } from "path";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@prisma/client";
import * as bcrypt from "bcrypt";
import { Client, Pool } from "pg";
import { bootstrapBaseData } from "../src/contexts/identity-access/infrastructure/bootstrap/base-data";
import {
  PERMISSIONS,
  RoleName,
  getPermissionsForRole,
} from "../src/contexts/identity-access/application";

// #173 DK1 (DOCKER_GOALS.md D4): a production database gets its roles,
// permissions and first Superuser from the bootstrap, not from the dev seed,
// which deletes everything first. It runs on every container start, so it
// must change nothing the second time and keep what the Superuser changed.
// It runs on its own database, migrated from scratch like a new server's.
const DATABASE = "effsync_bootstrap_test";
const backendDir = resolve(__dirname, "..");

const SUPERUSER = {
  username: "schuladmin",
  email: "admin@schule.example",
  password: "ein-langes-passwort",
  firstname: "EffSync",
  lastname: "Superuser",
};

describe("Production bootstrap on a new database (e2e)", () => {
  const url = new URL(process.env.DATABASE_URL!);
  const bootstrapUrl = new URL(url);
  bootstrapUrl.pathname = `/${DATABASE}`;
  let db: PrismaClient;

  const withAdmin = async (sql: string) => {
    const client = new Client({ connectionString: url.toString() });
    await client.connect();
    try {
      await client.query(sql);
    } finally {
      await client.end();
    }
  };

  beforeAll(async () => {
    await withAdmin(`DROP DATABASE IF EXISTS ${DATABASE} WITH (FORCE)`);
    await withAdmin(`CREATE DATABASE ${DATABASE}`);
    execSync("npx prisma migrate deploy", {
      cwd: backendDir,
      env: { ...process.env, DATABASE_URL: bootstrapUrl.toString() },
      stdio: "pipe",
    });
    const pool = new Pool({ connectionString: bootstrapUrl.toString() });
    db = new PrismaClient({
      adapter: new PrismaPg(pool, { disposeExternalPool: true }),
    });
  }, 120000);

  afterAll(async () => {
    await db?.$disconnect();
    await withAdmin(`DROP DATABASE IF EXISTS ${DATABASE} WITH (FORCE)`);
  });

  const rolePermissions = async (role: RoleName) =>
    (
      await db.roles_permissions.findMany({
        where: { roles: { name: role } },
        include: { permissions: true },
      })
    )
      .map((row) => row.permissions.name)
      .sort();

  it("creates the permissions, the roles with their defaults and the Superuser", async () => {
    const report = await bootstrapBaseData(db, SUPERUSER);

    expect(report).toEqual({
      permissionsCreated: PERMISSIONS.map((p) => p.name),
      rolesCreated: ["Superuser", "Student", "Teacher", "Admin"],
      superuser: "created",
    });
    for (const role of Object.values(RoleName)) {
      expect(await rolePermissions(role)).toEqual(
        [...getPermissionsForRole(role)].sort(),
      );
    }
    const user = await db.users.findUniqueOrThrow({
      where: { username: "schuladmin" },
      include: { user_roles: { include: { roles: true } } },
    });
    expect(user.user_roles.map((r) => r.roles.name)).toEqual(["Superuser"]);
    expect(await bcrypt.compare(SUPERUSER.password, user.password_hash!)).toBe(
      true,
    );
  });

  it("keeps the roles in the seed's order, so the IDs match it", async () => {
    const roles = await db.roles.findMany({ orderBy: { role_id: "asc" } });
    expect(roles.map((r) => r.name)).toEqual([
      "Superuser",
      "Student",
      "Teacher",
      "Admin",
    ]);
  });

  it("changes nothing the second time, and keeps a Superuser's change", async () => {
    const teacher = await db.roles.findFirstOrThrow({
      where: { name: RoleName.TEACHER },
    });
    await db.roles_permissions.deleteMany({
      where: {
        roles_id: teacher.role_id,
        permissions: { name: "delete_tasks" },
      },
    });
    const users = await db.users.count();

    const report = await bootstrapBaseData(db, {
      ...SUPERUSER,
      username: "zweiteradmin",
      email: "zweiter@schule.example",
    });

    expect(report).toEqual({
      permissionsCreated: [],
      rolesCreated: [],
      superuser: "exists",
    });
    expect(await rolePermissions(RoleName.TEACHER)).not.toContain(
      "delete_tasks",
    );
    expect(await db.users.count()).toBe(users);
  });

  it("refuses a Superuser whose username or e-mail another account has", async () => {
    await db.user_roles.deleteMany({ where: { roles: { name: "Superuser" } } });

    await expect(
      bootstrapBaseData(db, { ...SUPERUSER, username: "neueradmin" }),
    ).rejects.toThrow("already");
  });

  it("without a configured Superuser it creates none", async () => {
    const report = await bootstrapBaseData(db, null);

    expect(report.superuser).toBe("not-configured");
    expect(
      await db.user_roles.count({ where: { roles: { name: "Superuser" } } }),
    ).toBe(0);
  });
});
