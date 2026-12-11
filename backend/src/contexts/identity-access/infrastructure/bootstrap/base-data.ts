import { Prisma, PrismaClient } from "@prisma/client";
import * as bcrypt from "bcrypt";
import { BCRYPT_COST } from "../../application/password-hashing";
import { PERMISSIONS } from "../../domain/permission-catalog";
import { RoleName, getPermissionsForRole } from "../../domain/role-permissions";
import type { InitialSuperuser } from "./initial-superuser";

interface BootstrapReport {
  permissionsCreated: string[];
  rolesCreated: string[];
  superuser: "created" | "exists" | "not-configured";
}

// the order of the dev seed, so a new server's role IDs match it (1 Superuser)
const ROLE_ORDER: readonly RoleName[] = [
  RoleName.SUPERUSER,
  RoleName.STUDENT,
  RoleName.TEACHER,
  RoleName.ADMIN,
];

// one bootstrap at a time (the number of the issue, as SESSION_LOCK is 165)
const BOOTSTRAP_LOCK = 173;

/**
 * The base data a production database needs (#173, DOCKER_GOALS.md D4), run
 * on every start of the backend container after the migrations:
 * - the permissions of PERMISSIONS that are missing
 * - the roles that are missing, each new one with its default permissions;
 *   a role that exists keeps the permissions the Superuser gave it
 * - the first Superuser from INITIAL_SUPERUSER_*, while nobody has that role
 * It never deletes or changes a row, so a second run does nothing.
 */
export async function bootstrapBaseData(
  db: PrismaClient,
  superuser: InitialSuperuser | null,
): Promise<BootstrapReport> {
  // hashed outside the transaction: bcrypt takes a moment
  const passwordHash = superuser
    ? await bcrypt.hash(superuser.password, BCRYPT_COST)
    : null;

  return db.$transaction(async (tx) => {
    await tx.$executeRaw`SELECT pg_advisory_xact_lock(${BOOTSTRAP_LOCK}::int)`;
    const permissionsCreated = await createMissingPermissions(tx);
    const rolesCreated = await createMissingRoles(tx);
    const state = await createSuperuser(tx, superuser, passwordHash);
    return { permissionsCreated, rolesCreated, superuser: state };
  });
}

async function createMissingPermissions(
  tx: Prisma.TransactionClient,
): Promise<string[]> {
  const existing = new Set(
    (await tx.permissions.findMany({ select: { name: true } })).map(
      (p) => p.name,
    ),
  );
  const missing = PERMISSIONS.filter((p) => !existing.has(p.name));
  if (missing.length) await tx.permissions.createMany({ data: [...missing] });
  return missing.map((p) => p.name);
}

async function createMissingRoles(
  tx: Prisma.TransactionClient,
): Promise<string[]> {
  const existing = new Set(
    (await tx.roles.findMany({ select: { name: true } })).map((r) => r.name),
  );
  const permissionIds = new Map(
    (await tx.permissions.findMany()).map((p) => [p.name, p.permission_id]),
  );
  const created: string[] = [];
  for (const name of ROLE_ORDER) {
    if (existing.has(name)) continue;
    const role = await tx.roles.create({ data: { name } });
    await tx.roles_permissions.createMany({
      data: getPermissionsForRole(name).map((permission) => ({
        roles_id: role.role_id,
        permission_id: permissionIds.get(permission)!,
      })),
    });
    created.push(name);
  }
  return created;
}

async function createSuperuser(
  tx: Prisma.TransactionClient,
  superuser: InitialSuperuser | null,
  passwordHash: string | null,
): Promise<BootstrapReport["superuser"]> {
  const exists = await tx.user_roles.findFirst({
    where: { roles: { name: RoleName.SUPERUSER } },
  });
  if (exists) return "exists";
  if (!superuser || !passwordHash) return "not-configured";

  const taken = await tx.users.findFirst({
    where: {
      OR: [
        { username: { equals: superuser.username, mode: "insensitive" } },
        { email: { equals: superuser.email, mode: "insensitive" } },
      ],
    },
  });
  if (taken) {
    throw new Error(
      "INITIAL_SUPERUSER_USERNAME or _EMAIL is already used by another account",
    );
  }
  const role = await tx.roles.findFirstOrThrow({
    where: { name: RoleName.SUPERUSER },
  });
  await tx.users.create({
    data: {
      username: superuser.username,
      email: superuser.email,
      firstname: superuser.firstname,
      lastname: superuser.lastname,
      password_hash: passwordHash,
      user_roles: { create: { role_id: role.role_id } },
    },
  });
  return "created";
}
