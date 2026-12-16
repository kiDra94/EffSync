// The seed users of backend/prisma/seed.ts (development, demos and tests only),
// shared by the screenshot script and the Cypress commands.
// #164: Anna holds an extra manage_users grant in the seed; Peter is a teacher without it
export const SEED_USERS = { superuser: 'adminadmin', admin: 'adminadmin', teacher: 'alehrerin', plainTeacher: 'pschmidt', student: 'ffuchs' };
export const SEED_PASSWORD = 'password123';
