/**
 * #153 FG3 (G6): a user's role names, read by role id like the login (review
 * M37), and sent as a plain list (decision P4).
 */
export const ROLE_NAMES = {
  select: { roles: { select: { name: true } } },
  orderBy: { role_id: "asc" },
} as const;

type WithRoleRows = { user_roles: { roles: { name: string | null } }[] };

/** The user with `roles: string[]` instead of the nested role rows. */
export function withRoleNames<T extends WithRoleRows>({
  user_roles,
  ...user
}: T): Omit<T, "user_roles"> & { roles: string[] } {
  return {
    ...user,
    roles: user_roles
      .map(({ roles }) => roles.name)
      .filter((name): name is string => Boolean(name)),
  };
}
