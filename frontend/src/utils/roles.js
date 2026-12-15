/**
 * Role names in the app's language. The database names its roles in English
 * ("Teacher"); the interface shows them through role.* in the locale files.
 * Written out, so check:i18n sees every key in use.
 */
export const ROLE_KEYS = { student: 'role.student', teacher: 'role.teacher', admin: 'role.admin', superuser: 'role.superuser' };

/**
 * A role's name for the interface (#179, finding 6): the text for a role the
 * app knows, the role's own name for any other, '' without one.
 */
export function roleLabel(t, name) {
  if (!name) return '';
  const key = ROLE_KEYS[String(name).toLowerCase()];
  return key ? t(key) : String(name);
}
