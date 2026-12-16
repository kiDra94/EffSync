import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitepress';
import { sidebarDe, sidebarEn } from './sidebar.ts';
import { collectPage, writeHelpApi } from './helpApi.ts';
import { darkScreenshots } from './screenshots.ts';

// EffSync's manuals (#49, #50, DOCS_GOALS.md): the user manual in German (the
// root) and English (/en/), the operations manual in English (/en/operations/,
// H6). Served by the docs container under /help/ (H2).

// H7: the operations manual is in the image only when asked for
const withOperations = process.env.DOCS_OPERATIONS === 'true';
// H5: the app's own labels; the Docker build hands them in from outside
const appLocales = process.env.EFFSYNC_LOCALES
  ?? fileURLToPath(new URL('../../frontend/src/locales', import.meta.url));

export default defineConfig({
  srcDir: 'src',
  base: '/help/',
  cleanUrls: true,
  srcExclude: withOperations ? [] : ['en/operations/**'],
  title: 'EffSync Hilfe',
  description: 'Handbuch für EffSync',
  head: [['link', { rel: 'icon', type: 'image/svg+xml', href: '/help/logo.svg' }]],
  // no outside requests: fonts come from the system (school data protection)
  vite: {
    resolve: { alias: { '@app-locales': appLocales } },
    plugins: [
      {
        // the dev server has no buildEnd: it serves the help API of the last
        // build (npm run build once), so the app's help link works in dev too
        name: 'effsync-help-api-dev',
        configureServer(server) {
          const built = fileURLToPath(new URL('./dist/api/v1/pages.json', import.meta.url));
          server.middlewares.use(async (req, res, next) => {
            if (req.url?.split('?')[0] !== '/help/api/v1/pages.json') return next();
            try {
              const body = await readFile(built);
              res.setHeader('Content-Type', 'application/json');
              res.end(body);
            } catch {
              res.statusCode = 404;
              res.end('{"error":"run npm run build once for the help API"}');
            }
          });
        },
      },
    ],
  },
  // the screenshots follow the light or dark theme
  markdown: { config: (md) => md.use(darkScreenshots) },
  // H3: the help API (api/v1/pages.json)
  transformPageData(pageData, { siteConfig }) {
    collectPage(pageData, siteConfig.site.base);
  },
  buildEnd: writeHelpApi,
  themeConfig: {
    logo: '/logo.svg',
    siteTitle: 'EffSync',
    search: {
      provider: 'local',
      options: {
        locales: {
          root: {
            translations: {
              button: { buttonText: 'Suchen', buttonAriaLabel: 'Im Handbuch suchen' },
              modal: {
                displayDetails: 'Details anzeigen',
                resetButtonTitle: 'Suche löschen',
                backButtonTitle: 'Suche schließen',
                noResultsText: 'Keine Treffer für',
                footer: {
                  selectText: 'öffnen',
                  navigateText: 'wechseln',
                  closeText: 'schließen',
                },
              },
            },
          },
        },
      },
    },
  },
  locales: {
    root: {
      label: 'Deutsch',
      lang: 'de',
      themeConfig: {
        nav: [{ text: 'Handbuch', link: '/manual/quick-start' }],
        sidebar: sidebarDe,
        outline: { label: 'Auf dieser Seite', level: [2, 3] },
        docFooter: { prev: 'Zurück', next: 'Weiter' },
        darkModeSwitchLabel: 'Darstellung',
        lightModeSwitchTitle: 'Helle Darstellung',
        darkModeSwitchTitle: 'Dunkle Darstellung',
        sidebarMenuLabel: 'Menü',
        returnToTopLabel: 'Nach oben',
        langMenuLabel: 'Sprache',
        skipToContentLabel: 'Zum Inhalt springen',
        notFound: {
          title: 'Seite nicht gefunden',
          quote: 'Diese Seite gibt es im Handbuch nicht.',
          linkLabel: 'Zur Startseite',
          linkText: 'Zur Startseite',
        },
      },
    },
    en: {
      label: 'English',
      lang: 'en',
      title: 'EffSync Help',
      description: 'Manual for EffSync',
      themeConfig: {
        nav: [
          { text: 'Manual', link: '/en/manual/quick-start' },
          ...(withOperations ? [{ text: 'Operations', link: '/en/operations/' }] : []),
        ],
        sidebar: sidebarEn(withOperations),
        outline: { label: 'On this page', level: [2, 3] },
      },
    },
  },
});
