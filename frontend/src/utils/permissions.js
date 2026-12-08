/**
 * #147 follow-up: a permission's name for people, its description
 * ("Benutzer verwalten"); the technical name (`manage_users`) without one.
 */
export const permissionLabel = (permission) => permission?.description || permission?.name || '';
