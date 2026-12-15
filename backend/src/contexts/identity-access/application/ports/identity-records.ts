/**
 * Row shapes the identity-access ports return. They are Prisma's generated
 * types, imported type-only: application code uses them as plain data and
 * never calls Prisma (that is infrastructure's job).
 */
import type { Prisma, users } from "@prisma/client";
import type { AVATAR_VERSION } from "../../../../shared/application/profile-picture";
import type { ROLE_NAMES } from "../role-names";

/**
 * A user's row; the password hash and Google id are left out unless a query
 * asks for them.
 */
export type UserRecord = users;

/** A user with their roles. */
export type UserWithRoles = Prisma.usersGetPayload<{
  include: { user_roles: { include: { roles: true } } };
}>;

/**
 * A user in the administration's list: name, e-mail, avatar version and role
 * names.
 */
export type UserSummary = Prisma.usersGetPayload<{
  select: {
    user_id: true;
    firstname: true;
    lastname: true;
    username: true;
    email: true;
    user_avatars: typeof AVATAR_VERSION;
    user_roles: typeof ROLE_NAMES;
  };
}>;

/** A user as the chat's people picker shows them. */
export type UserForChat = Prisma.usersGetPayload<{
  select: {
    user_id: true;
    firstname: true;
    lastname: true;
    username: true;
    user_avatars: typeof AVATAR_VERSION;
  };
}>;

/**
 * A user with their roles, direct permissions and whether two-factor sign-in is
 * on.
 */
export type UserWithAccess = Prisma.usersGetPayload<{
  select: {
    user_id: true;
    firstname: true;
    lastname: true;
    username: true;
    email: true;
    user_avatars: typeof AVATAR_VERSION;
    user_roles: { include: { roles: true } };
    user_permissions: { include: { permissions: true } };
    // #179 (finding 2): whether 2FA is on, never the secret
    user_two_factor: { select: { enabled_at: true } };
  };
}>;

/** A direct grant with its permission. */
export type UserPermissionWithPermission = Prisma.user_permissionsGetPayload<{
  include: { permissions: true };
}>;

/** A user's role assignment with the role. */
export type UserRoleWithRole = Prisma.user_rolesGetPayload<{
  include: { roles: true };
}>;

/** A user's role assignment with the role's permissions. */
export type UserRoleWithRolePermissions = Prisma.user_rolesGetPayload<{
  include: {
    roles: {
      include: { roles_permissions: { include: { permissions: true } } };
    };
  };
}>;

/** A role with its permissions. */
export type RoleWithPermissions = Prisma.rolesGetPayload<{
  include: { roles_permissions: { include: { permissions: true } } };
}>;

/** A permission with the roles and users it is given to. */
export type PermissionWithAssignments = Prisma.permissionsGetPayload<{
  include: {
    roles_permissions: { include: { roles: true } };
    user_permissions: true;
  };
}>;

/** A role's row. */
export type RoleRecord = Prisma.rolesGetPayload<object>;
/** A permission's row. */
export type PermissionRecord = Prisma.permissionsGetPayload<object>;
/** A direct grant's row. */
export type UserPermissionRecord = Prisma.user_permissionsGetPayload<object>;
/** A role assignment's row. */
export type UserRoleRecord = Prisma.user_rolesGetPayload<object>;

/** A grant of a permission name to a user, directly or through a role (M37). */
export interface PermissionGrant {
  name: string;
  via: "user" | "role";
  flags: number;
  /** Only direct grants have a validity period. */
  valid_from: Date | null;
  valid_to: Date | null;
}
