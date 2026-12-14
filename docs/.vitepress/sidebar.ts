import type { DefaultTheme } from 'vitepress';

// The pages of both manuals, in reading order. The English user manual has
// the same pages as the German one (H6).

export const sidebarDe: DefaultTheme.Sidebar = {
  '/manual/': [
    {
      text: 'Erste Schritte',
      items: [
        { text: 'Kurzanleitung', link: '/manual/quick-start' },
        { text: 'Anmelden und Konto', link: '/manual/sign-in' },
        { text: 'Übersicht und Navigation', link: '/manual/overview' },
      ],
    },
    {
      text: 'Arbeiten',
      items: [
        { text: 'Aufgaben und Projekte', link: '/manual/tasks' },
        { text: 'Abgaben und Bewertungen', link: '/manual/submissions' },
        { text: 'Kalender und Stundenplan', link: '/manual/calendar' },
        { text: 'Chat', link: '/manual/chat' },
        { text: 'Dokumente und Notizen', link: '/manual/documents' },
      ],
    },
    {
      text: 'Schule',
      items: [
        { text: 'Klassen', link: '/manual/classes' },
        { text: 'Verwaltung', link: '/manual/admin' },
      ],
    },
    {
      text: 'Mehr',
      items: [
        { text: 'Profil und Einstellungen', link: '/manual/profile' },
        { text: 'Als App installieren', link: '/manual/app' },
        { text: 'Abläufe nach Rolle', link: '/manual/workflows' },
        { text: 'Probleme und Fragen', link: '/manual/troubleshooting' },
      ],
    },
  ],
};

const manualEn: DefaultTheme.SidebarItem[] = [
  {
    text: 'Getting started',
    items: [
      { text: 'Quick start', link: '/en/manual/quick-start' },
      { text: 'Signing in and your account', link: '/en/manual/sign-in' },
      { text: 'Overview and navigation', link: '/en/manual/overview' },
    ],
  },
  {
    text: 'Working',
    items: [
      { text: 'Tasks and projects', link: '/en/manual/tasks' },
      { text: 'Submissions and grades', link: '/en/manual/submissions' },
      { text: 'Calendar and timetable', link: '/en/manual/calendar' },
      { text: 'Chat', link: '/en/manual/chat' },
      { text: 'Documents and notes', link: '/en/manual/documents' },
    ],
  },
  {
    text: 'School',
    items: [
      { text: 'Classes', link: '/en/manual/classes' },
      { text: 'Administration', link: '/en/manual/admin' },
    ],
  },
  {
    text: 'More',
    items: [
      { text: 'Profile and settings', link: '/en/manual/profile' },
      { text: 'Installing the app', link: '/en/manual/app' },
      { text: 'Workflows by role', link: '/en/manual/workflows' },
      { text: 'Problems and questions', link: '/en/manual/troubleshooting' },
    ],
  },
];

const operations: DefaultTheme.SidebarItem[] = [
  {
    text: 'Operations',
    items: [
      { text: 'Overview', link: '/en/operations/' },
      { text: 'Setup', link: '/en/operations/setup' },
      { text: 'Operating', link: '/en/operations/operating' },
      { text: 'Backup and restore', link: '/en/operations/backup' },
      { text: 'Security', link: '/en/operations/security' },
      { text: 'Monitoring and logs', link: '/en/operations/monitoring' },
      { text: 'Troubleshooting', link: '/en/operations/troubleshooting' },
      { text: 'Manuals and help API', link: '/en/operations/help' },
    ],
  },
];

export function sidebarEn(withOperations: boolean): DefaultTheme.Sidebar {
  return {
    '/en/manual/': manualEn,
    ...(withOperations ? { '/en/operations/': operations } : {}),
  };
}
