import type { DefaultTheme } from 'vitepress';
// #180 O4: written by npm run gen:api with the API reference's pages
import apiSidebar from './generated/api-sidebar.json';
// #180 O5: written by npm run gen:code (typedoc-vitepress-theme)
import backendSidebar from '../src/en/operations/reference/code/backend/typedoc-sidebar.json';
import frontendSidebar from '../src/en/operations/reference/code/frontend/typedoc-sidebar.json';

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

// #180 (OPS_DOCS_GOALS.md): the operations manual in the four parts of
// Diátaxis: learn, do, look up, understand
const operations: DefaultTheme.SidebarItem[] = [
  { text: 'Overview', link: '/en/operations/' },
  {
    text: 'Tutorial',
    items: [{ text: 'First installation', link: '/en/operations/tutorial/first-installation' }],
  },
  {
    text: 'How-to guides',
    link: '/en/operations/how-to/',
    items: [
      { text: 'Start, stop and status', link: '/en/operations/how-to/start-stop' },
      { text: 'Update', link: '/en/operations/how-to/update' },
      { text: 'Roll back an update', link: '/en/operations/how-to/rollback' },
      { text: 'Back up', link: '/en/operations/how-to/backup' },
      { text: 'Restore a backup', link: '/en/operations/how-to/restore' },
      { text: 'Set up the reverse proxy', link: '/en/operations/how-to/reverse-proxy' },
      { text: 'Set up mail', link: '/en/operations/how-to/mail' },
      { text: 'Set up Google sign-in', link: '/en/operations/how-to/google-sign-in' },
      { text: 'Set up monitoring', link: '/en/operations/how-to/monitoring' },
      { text: 'Adjust the rate limits', link: '/en/operations/how-to/rate-limits' },
      { text: 'Move to another server', link: '/en/operations/how-to/move-server' },
      { text: 'Reset two-factor sign-in', link: '/en/operations/how-to/reset-2fa' },
      { text: 'Change a secret', link: '/en/operations/how-to/rotate-secrets' },
      { text: 'Troubleshooting', link: '/en/operations/how-to/troubleshooting' },
    ],
  },
  {
    text: 'Reference',
    items: [
      { text: 'Configuration', link: '/en/operations/reference/configuration' },
      { text: 'Services', link: '/en/operations/reference/services' },
      { text: 'Scheduled jobs', link: '/en/operations/reference/scheduled-jobs' },
      { text: 'Rate limits', link: '/en/operations/reference/rate-limits' },
      { text: 'Health and logs', link: '/en/operations/reference/health-and-logs' },
      { text: 'Help API and manuals', link: '/en/operations/reference/help-api' },
      {
        text: 'REST API',
        link: '/en/operations/reference/api/',
        collapsed: true,
        items: apiSidebar,
      },
      {
        text: 'Code',
        link: '/en/operations/reference/code/',
        collapsed: true,
        items: [
          { text: 'Backend', link: '/en/operations/reference/code/backend/', collapsed: true, items: backendSidebar },
          { text: 'Frontend', link: '/en/operations/reference/code/frontend/', collapsed: true, items: frontendSidebar },
        ],
      },
    ],
  },
  {
    text: 'Explanation',
    items: [
      { text: 'Architecture', link: '/en/operations/explanation/architecture' },
      { text: 'Security model', link: '/en/operations/explanation/security-model' },
      { text: 'Backups', link: '/en/operations/explanation/backups' },
    ],
  },
];

export function sidebarEn(withOperations: boolean): DefaultTheme.Sidebar {
  return {
    '/en/manual/': manualEn,
    ...(withOperations ? { '/en/operations/': operations } : {}),
  };
}
