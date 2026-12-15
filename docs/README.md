# EffSync manuals

The user manual (German and English) and the operations manual (English) of EffSync, built with [VitePress](https://vitepress.dev) and served by a container of their own under `/help/` (issues #49 and #50, plan in [DOCS_GOALS.md](../DOCS_GOALS.md)).

| Path | What |
|---|---|
| `src/manual/` | user manual, German (`/help/manual/…`) |
| `src/en/manual/` | user manual, English (`/help/en/manual/…`) |
| `src/en/operations/` | operations manual, English (`/help/en/operations/…`); in the image only with `DOCS_OPERATIONS=true` |
| `src/public/` | logo and screenshots |
| `.vitepress/config.mts`, `sidebar.ts` | site settings and the page order |
| `.vitepress/helpApi.ts` | the help API (`api/v1/pages.json`), written at build time |
| `.vitepress/theme/` | the `<Ui>` component and the colors |
| `scripts/security-headers.mjs` | the container's CSP, with the hashes of VitePress's inline scripts |

## Running it

Node 24, as the apps.

```bash
cd docs
npm ci
npm run dev        # http://localhost:5174/help/, with the operations manual: DOCS_OPERATIONS=true npm run dev
npm run build      # .vitepress/dist; a dead link fails the build
```

**With the app:** run the app's Vite dev server as usual (`cd frontend && npm run frontend`) and `npm run dev` here; Vite forwards `/help` to port 5174, so the app's help link opens the manual. The dev server serves the help API of the last build, so run `npm run build` once (and again after changing a page's front matter).

## Writing

- **App labels:** name a button, menu or field with `<Ui k="nav.tasks" />`. It shows the label from the app's own `frontend/src/locales/de.json` or `en.json`, in the page's language, so the manual says what the app says. Placeholders: `<Ui k="nav.countOpen" :p="{ n: 3 }" />`. An unknown key fails the build.
- **Front matter:** every manual page has a `description` and, where it explains a screen of the app, `appRoutes` with the app's route names (`frontend/src/router/index.js`). The app's help link opens the page whose `appRoutes` contain the current route.
- **Both languages:** a page in `src/manual/` has its twin with the same file name in `src/en/manual/`.

### Screenshots

The screenshots under `src/public/screenshots/{de,en}/` come from the **test database** only (never real data): start the test database, the backend against it and the frontend as `frontend/README.md` describes under "Screenshots", then use the frontend's screenshot script, for example

```bash
cd frontend
node scripts/screenshots.mjs --routes 'teacher:/tasks!board,student:/grades!grades' \
  --widths 1280 --themes light,dark --axe-widths 0 --lang en --out /tmp/shots
magick /tmp/shots/teacher-tasks-board-en-light-1280.png -quality 80 \
  ../docs/src/public/screenshots/en/tasks-board.webp
magick /tmp/shots/teacher-tasks-board-en-dark-1280.png -quality 80 \
  ../docs/src/public/screenshots/en/dark/tasks-board.webp
```

Every screenshot exists twice, light and dark from the same run, and the manual shows the one that fits the reader's theme: a Markdown image `![…](/screenshots/en/tasks-board.webp)` renders both pictures, the dark twin from `dark/` (`.vitepress/screenshots.ts`), and the CSS hides the other one. The build fails when a dark twin is missing; `check:pages` checks that every page shows both. 1280 px wide (390 px for a phone, with `-phone` in the name), WebP at quality 80, the same file name in both languages. The script sets the language through the seed users' settings and puts them back afterwards.

## The help API

`npm run check:pages` (after a build, in CI too) checks it: every page has a title and a description, its `appRoutes` exist in the app's router, and every page of the user manual has its twin in the other language. `npm run check:pages -- --complete` also wants every screen of the app explained in both languages; CI runs it like that, so a new screen in the router needs a page.

`GET /help/api/v1/pages.json`, public and read-only, written at build time:

```json
{
  "version": 1,
  "pages": [
    {
      "id": "manual/tasks",
      "lang": "de",
      "section": "manual",
      "title": "Aufgaben",
      "description": "…",
      "url": "/help/manual/tasks",
      "appRoutes": ["TaskList", "TaskDetail"],
      "headings": [{ "text": "Eine Aufgabe anlegen", "url": "/help/manual/tasks#eine-aufgabe-anlegen" }]
    }
  ]
}
```

`section` is `start`, `manual` or `operations`. A breaking change to the format gets a new version (`/api/v2/`), and `v1` stays until the app no longer asks for it.

## The container

`docs/Dockerfile` builds the site and serves it with nginx (unprivileged, port 8080, no port published). `docker-compose.prod.yml` builds it as the service `docs` and hands in the app's language files as the build context `locales`; the frontend's nginx forwards `/help/` to it. By hand:

```bash
docker build --build-context locales=frontend/src/locales -t effsync-docs docs
```
