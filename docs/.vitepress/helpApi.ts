import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import type { PageData, SiteConfig } from 'vitepress';

// H3 (DOCS_GOALS.md): the help API, static JSON written at build time.
// GET /help/api/v1/pages.json lists every page of the manuals: which
// language, what it is called, what it explains, and which of the app's
// routes (frontend/src/router/index.js, by name) it belongs to (H4).

export const API_VERSION = 1;

export interface HelpPage {
  id: string;
  lang: string;
  section: 'start' | 'manual' | 'operations';
  title: string;
  description: string;
  url: string;
  appRoutes: string[];
  headings: { text: string; url: string }[];
}

const pages = new Map<string, Omit<HelpPage, 'headings'>>();

const langOf = (relativePath: string) => (relativePath.startsWith('en/') ? 'en' : 'de');

function sectionOf(relativePath: string): HelpPage['section'] {
  if (/(^|\/)operations\//.test(relativePath)) return 'operations';
  if (/(^|\/)manual\//.test(relativePath)) return 'manual';
  return 'start';
}

// the page's address under the base, as cleanUrls writes it
function urlOf(base: string, relativePath: string): string {
  const path = relativePath.replace(/(^|\/)index\.md$/, '$1').replace(/\.md$/, '');
  return `${base}${path}`;
}

/** transformPageData: remembers what the API says about a page. */
export function collectPage(pageData: PageData, base: string): void {
  if (pageData.isNotFound || !pageData.relativePath) return;
  const routes = pageData.frontmatter.appRoutes;
  pages.set(pageData.relativePath, {
    id: pageData.relativePath.replace(/\.md$/, ''),
    lang: langOf(pageData.relativePath),
    section: sectionOf(pageData.relativePath),
    title: pageData.title || pageData.frontmatter.hero?.name || '',
    description: pageData.description || pageData.frontmatter.hero?.tagline || '',
    url: urlOf(base, pageData.relativePath),
    appRoutes: Array.isArray(routes) ? routes.map(String) : [],
  });
}

const stripTags = (html: string) =>
  html.replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/​/g, '').trim();

/** The level-2 headings of a built page, with the anchors the site uses. */
export function headingsOf(html: string, url: string): HelpPage['headings'] {
  return [...html.matchAll(/<h2 id="([^"]+)"[^>]*>([\s\S]*?)<\/h2>/g)].map(([, id, inner]) => ({
    text: stripTags(inner.replace(/<a class="header-anchor"[\s\S]*?<\/a>/, '')),
    url: `${url}#${id}`,
  }));
}

/** buildEnd: writes api/v1/pages.json next to the site. */
export async function writeHelpApi(siteConfig: SiteConfig): Promise<void> {
  const list: HelpPage[] = [];
  for (const [relativePath, page] of [...pages].sort(([a], [b]) => a.localeCompare(b))) {
    const html = await readFile(join(siteConfig.outDir, relativePath.replace(/\.md$/, '.html')), 'utf8');
    list.push({ ...page, headings: headingsOf(html, page.url) });
  }
  const dir = join(siteConfig.outDir, 'api', `v${API_VERSION}`);
  await mkdir(dir, { recursive: true });
  await writeFile(join(dir, 'pages.json'), `${JSON.stringify({ version: API_VERSION, pages: list }, null, 2)}\n`);
}
