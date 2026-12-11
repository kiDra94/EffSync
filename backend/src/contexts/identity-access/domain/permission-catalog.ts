/**
 * The permissions EffSync knows, as stored in the `permissions` table. The
 * dev seed and the production bootstrap (#173) both write this list; which
 * role gets which by default is in role-permissions.ts.
 *
 * Flags: READ 4, WRITE 2, EXECUTE 1.
 */
export const PERMISSIONS: readonly {
  name: string;
  description: string;
  flags: number;
}[] = [
  { name: "view_dashboard", description: "Dashboard anschauen", flags: 4 },
  { name: "manage_users", description: "Benutzer verwalten", flags: 7 },
  { name: "create_tasks", description: "Aufgaben erstellen", flags: 7 },
  { name: "edit_tasks", description: "Aufgaben bearbeiten", flags: 6 },
  { name: "delete_tasks", description: "Aufgaben löschen", flags: 5 },
  { name: "view_grades", description: "Noten einsehen", flags: 4 },
  { name: "edit_grades", description: "Noten eintragen", flags: 6 },
  { name: "manage_classes", description: "Klassen verwalten", flags: 7 },
  { name: "view_schedules", description: "Stundenpläne anschauen", flags: 4 },
  { name: "manage_system", description: "System administrieren", flags: 7 },
];
