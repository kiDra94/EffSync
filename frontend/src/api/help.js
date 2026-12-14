import { HELP_URL } from '@/config/urls';

// #50 (DOCS_GOALS.md H3, H4): the manuals' help API, static JSON from the docs
// container (docs/README.md, "The help API").

/** The pages of the manuals (`api/v1/pages.json`), or a rejection. */
export async function fetchHelpPages() {
  const res = await fetch(`${HELP_URL}api/v1/pages.json`, { headers: { Accept: 'application/json' } });
  if (!res.ok) throw new Error(`help API: ${res.status}`);
  const body = await res.json();
  if (body?.version !== 1 || !Array.isArray(body.pages)) throw new Error('help API: unknown format');
  return body.pages;
}
