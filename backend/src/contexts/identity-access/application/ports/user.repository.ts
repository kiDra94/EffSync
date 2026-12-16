import type {
  PermissionRecord,
  RoleRecord,
  UserForChat,
  UserPermissionRecord,
  UserPermissionWithPermission,
  UserRecord,
  UserRoleRecord,
  UserRoleWithRole,
  UserRoleWithRolePermissions,
  UserSummary,
  UserWithAccess,
  UserWithRoles,
} from "./identity-records";

/** A new account's fields. */
export interface NewUser {
  email: string;
  username: string;
  firstname: string;
  lastname: string;
  /** null for an account that signs in only with Google */
  password_hash: string | null;
  google_id?: string;
  /** #174 SR10: null only from the registration, else confirmed now */
  email_verified_at?: Date | null;
}

/**
 * What PATCH /api/users/{id} and /me change: names, e-mail and username, never
 * the password or the Google id.
 */
export type UserChanges = Partial<
  Omit<NewUser, "password_hash" | "google_id" | "email_verified_at">
>;

/** The user as JwtStrategy reads them on every request (M37). */
export interface SessionUser {
  email: string;
  firstname: string;
  lastname: string;
  role: string | null;
}

/** Users, their roles and their direct permissions (port; Prisma in infrastructure). */
export abstract class UserRepository {
  /** Throws a 409 if the username or e-mail is taken (unique index). */
  abstract create(data: NewUser): Promise<UserRecord>;
  abstract findById(userId: number): Promise<UserRecord | null>;
  abstract findByEmail(email: string): Promise<UserRecord | null>;
  abstract findByUsername(username: string): Promise<UserRecord | null>;
  /**
   * Whether an account uses the username or the e-mail (case-insensitive,
   * like the login); one query (M29).
   */
  abstract isTaken(username: string, email: string): Promise<boolean>;
  abstract findByIdWithRoles(userId: number): Promise<UserWithRoles | null>;
  /**
   * What every authenticated request needs: the user's name, e-mail and
   * first role (lowest role id), in one query (M37: it took three).
   */
  abstract findSessionUser(userId: number): Promise<SessionUser | null>;
  abstract findByUsernameWithRoles(
    username: string,
  ): Promise<UserWithRoles | null>;
  abstract findByEmailWithRoles(email: string): Promise<UserWithRoles | null>;
  abstract findByGoogleIdWithRoles(
    googleId: string,
  ): Promise<UserWithRoles | null>;
  /**
   * Links the Google id and clears the password (#174 SR7): whoever
   * registered with the address before can't sign in with theirs. Google
   * proved the address, so it counts as confirmed (SR10). Joins an open
   * unit of work.
   */
  abstract linkGoogleAccount(userId: number, googleId: string): Promise<void>;
  /** #174 SR10: the address is confirmed now; joins an open unit of work. */
  abstract confirmEmail(userId: number): Promise<void>;
  abstract findSummary(userId: number): Promise<UserSummary | null>;
  abstract findAllForChat(): Promise<UserForChat[]>;
  abstract findAllWithAccess(): Promise<UserWithAccess[]>;
  /** Throws a 409 if the new username or e-mail is taken (unique index). */
  abstract update(userId: number, changes: UserChanges): Promise<UserRecord>;
  abstract updatePasswordHash(
    userId: number,
    passwordHash: string,
  ): Promise<UserRecord>;
  /**
   * Locks the user's row until the unit of work ends and
   * returns the user; null if there is none. Run inside a unit of work.
   */
  abstract lockForDeletion(userId: number): Promise<UserRecord | null>;
  /**
   * Account deletion (T10, decision H1): shared content moves to the ghost
   * user, personal rows are deleted, then the user row. Run inside a unit of
   * work, after lockForDeletion.
   */
  abstract anonymizeAndDelete(userId: number): Promise<UserRecord>;

  abstract findRoleById(roleId: number): Promise<RoleRecord | null>;
  abstract findRoleByName(name: string): Promise<RoleRecord | null>;
  abstract findUserRole(
    userId: number,
    roleId: number,
  ): Promise<UserRoleRecord | null>;
  abstract assignRole(userId: number, roleId: number): Promise<UserRoleRecord>;
  /**
   * Assigns the role and returns the assignment with the role and its
   * permissions, for the answer; it copies nothing (decision I3).
   */
  abstract assignRoleWithDetails(
    userId: number,
    roleId: number,
  ): Promise<UserRoleWithRolePermissions>;
  abstract countUsersWithRole(roleId: number): Promise<number>;
  abstract removeRole(
    userId: number,
    roleId: number,
  ): Promise<UserRoleWithRole>;
  abstract findRolesWithPermissions(
    userId: number,
  ): Promise<UserRoleWithRolePermissions[]>;

  abstract findPermissionById(
    permissionId: number,
  ): Promise<PermissionRecord | null>;
  abstract findUserPermission(
    userId: number,
    permissionId: number,
  ): Promise<UserPermissionRecord | null>;
  abstract grantPermission(
    userId: number,
    permissionId: number,
    validFrom: Date | null,
    validTo: Date | null,
  ): Promise<UserPermissionWithPermission>;
  abstract revokePermission(
    userId: number,
    permissionId: number,
  ): Promise<UserPermissionRecord>;
  abstract findPermissionsOfUser(
    userId: number,
  ): Promise<UserPermissionWithPermission[]>;
}
