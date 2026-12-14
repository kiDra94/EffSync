import type { DefaultTheme } from 'vitepress';

// The pages of both manuals, in reading order. The English user manual has
// the same pages as the German one (H6).

export const sidebarDe: DefaultTheme.Sidebar = {
  '/manual/': [
    {
      text: 'Erste Schritte',
      items: [{ text: 'Kurzanleitung', link: '/manual/quick-start' }],
    },
  ],
};

const manualEn: DefaultTheme.SidebarItem[] = [
  {
    text: 'Getting started',
    items: [{ text: 'Quick start', link: '/en/manual/quick-start' }],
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
