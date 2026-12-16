import { ForbiddenException } from "@nestjs/common";
import { RoleName } from "../domain/role-permissions";
import type { UserRepository } from "./ports/user.repository";

/** Whether the user has the Superuser role. */
export async function isSuperuser(
  users: UserRepository,
  userId: number,
): Promise<boolean> {
  const user = await users.findByIdWithRoles(userId);
  return !!user?.user_roles?.some(
    (userRole) => userRole.roles?.name === RoleName.SUPERUSER,
  );
}

/**
 * Review M35: only a Superuser changes a Superuser's account; otherwise an
 * Admin could take it over (new e-mail, password reset). #174 SR9 (L1): the
 * same for the 2FA reset, the direct permissions and the roles.
 */
export async function assertMayManageAccount(
  users: UserRepository,
  userId: number,
  actingUserId: number,
) {
  if (
    (await isSuperuser(users, userId)) &&
    !(await isSuperuser(users, actingUserId))
  ) {
    throw new ForbiddenException(
      "Nur ein Superuser darf das Konto eines Superusers ändern",
    );
  }
}
