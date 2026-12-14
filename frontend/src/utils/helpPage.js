import { HELP_URL } from '@/config/urls';

// #50 (DOCS_GOALS.md H4): which page of the manual explains the screen the
// user is on. The help API lists each page with the app routes it covers.

// the API's page addresses are paths on the manuals' host: as they are when
// the manuals are on the app's own origin (/help/), else on HELP_URL's
const onHelpHost = (path) => (/^https?:\/\//i.test(HELP_URL) ? new URL(path, HELP_URL).href : path);

/** The manual's start page in a language: /help/ in German, /help/en/ in English. */
export function helpStartUrl(lang) {
  return lang === 'en' ? `${HELP_URL}en/` : HELP_URL;
}

/**
 * The address of the page for `routeName` in `lang`: the page whose
 * `appRoutes` name the route (the one naming the fewest routes, as the most
 * specific), else the start page of that language.
 */
export function helpPageUrl(pages, { routeName, lang }) {
  const language = lang === 'en' ? 'en' : 'de';
  const inLanguage = (pages ?? []).filter((page) => page.lang === language);
  const matches = routeName
    ? inLanguage.filter((page) => page.appRoutes?.includes(routeName))
    : [];
  const page = [...matches].sort((a, b) => a.appRoutes.length - b.appRoutes.length)[0]
    ?? inLanguage.find((candidate) => candidate.section === 'start');
  return page ? onHelpHost(page.url) : helpStartUrl(language);
}
