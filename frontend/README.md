# EffSync Frontend

The web app of EffSync, built with **Vue 3**, **Vite**, **Pinia**, **Vue Router** and **Bootstrap 5**, in German and English. How to run the whole project is in the [main README](../README.md). Deutsch: [README.de.md](README.de.md).

## Getting started

```bash
npm install
cp .env.example .env
npm run frontend          # http://localhost:5173, needs the backend on port 3000
```

After the backend's seed you can log in, for example, as Superuser `adminadmin` with the password `password123` (development only).

`VITE_API_URL` and `VITE_WS_URL` in `.env` point to the backend. Without them the app talks to its own origin, as behind a reverse proxy or through Vite's dev proxy (`vite.config.js` forwards `/api` and `/socket.io`). `src/config/urls.js` is the only module that knows these addresses.

**Help (#49, #50):** The question mark next to the notifications ("Hilfe") and "Hilfe" on the sign-in pages open the manuals under `/help/`, on the page for the current screen (`src/stores/helpStore.js` reads `/help/api/v1/pages.json` and picks the page whose `appRoutes` name the route). Vite forwards `/help` to the manuals' dev server on port 5174 (`cd ../docs && npm run dev`); without it the link opens an error page. `VITE_HELP_URL` points the link elsewhere, for example to another host.

**Without a backend:** `npm run dev` starts a `json-server` mock API (`mockdb.json`, port 3001) next to Vite. Set `VITE_DEV_MODE=true` in `.env` for it.

## Structure

```
src/
├── api/           the HTTP client (httpClient.js) and one module per backend area
├── stores/        Pinia stores: global ones (auth, settings, search, notifications, metrics)
│   └── entities/  entity stores (tasks, chats, documents, notes, users, ...)
├── views/         one component per route
├── components/    UI components, grouped by feature (tasks, chat, calendar, admin, ...)
│   └── ui/        the base components of the design system (buttons, fields, chips, dialog, menu, ...)
├── composables/   shared logic (calendar, chat, task filters and validation)
├── router/        routes and the auth/role guards
├── config/        backend URLs, priorities, task statuses
├── styles/        tokens.css (every color), base.css, bootstrap-theme.css
├── locales/       de.json and en.json, the UI texts
└── i18n.js        vue-i18n setup (German default and fallback)
```

Data flows **view/component → store → `api/` → backend**. Views and components only render and call stores; they never import from `@/api/` or call `fetch` directly, which an ESLint `no-restricted-imports` rule enforces. There is exactly one axios instance (`src/api/httpClient.js`), which attaches the access token and refreshes it when it expires.

## Design system and languages (#147)

- **Colors only from tokens:** `src/styles/tokens.css` holds every color, light by default and dark under `[data-theme="dark"]` on `<html>`, which `settingsStore` sets from the user's theme. Dark mode is only that second set of values; no component has rules of its own for it. Bootstrap's variables point to the tokens (`bootstrap-theme.css`). Font: Inter (self-hosted); icons: `@lucide/vue`.
- **Base components:** `src/components/ui/` (`UiButton`, `UiField`, `UiInput`, `UiSelect`, `UiSegmented`, `UiToggle`, `UiTabs`, `StatusChip`, `PriorityFlag`, `DueChip`, `UiDialog`, `UiNameConfirmDialog`, `UiMenu`, `UiEmptyState`, ...). In development, `/ui-katalog` shows all of them in every state. Don't reuse Bootstrap class names (`row`, `card`, `btn`, ...) in new components.
- **German and English:** every UI text comes from `src/locales/de.json` and `en.json` through vue-i18n (`useI18n()` / `t('key')`). German is the default and the fallback. Each user's language is saved on the server (`GET/PATCH /api/users/me/settings`, `language`). Before login, the browser's last choice applies. Texts from the backend (e-mails, notifications, server messages) stay German.

## Scripts

| Script | What it does |
|---|---|
| `npm run frontend` | Vite dev server on port 5173 |
| `npm run dev` | dev server plus the `json-server` mock API |
| `npm run build` / `npm run preview` | production build to `dist/` and a local preview of it |
| `npm test` / `npm run test:ui` | Vitest in watch mode / with its browser UI |
| `npm run test:coverage` | Vitest once, with the coverage thresholds from `vite.config.js` |
| `npm run test:e2e` | Cypress headless with the default timeouts, for a preview build (`npm run build && npm run preview`) as in CI |
| `npm run test:e2e:dev` / `npm run test:e2e:open` | Cypress headless / interactive with 15 s timeouts, for the running dev server, whose first page loads can take that long |
| `npm run lint` / `npm run lint:fix` | ESLint without / with autofix |
| `npm run knip` | report unused files, exports and dependencies |

## Tests

- **Component and store tests** (Vitest, `*.spec.js` next to the code). CI enforces at least 90 % coverage for `authStore.js`, `taskStore.js` and `httpClient.js`, and 75 % for the router guards.
- **Cypress** (`cypress/e2e/`): task creation, documents, notifications, e-mail preferences, the Google sign-in callback, the session without browser storage, the lesson editor and the unread chat badges with "Gelesen". They run in CI (job `frontend-e2e`) in Chrome and in Edge (#158) against a preview build (`vite build`, then `vite preview`) and a backend on the seeded test database.
  - `create-task.cy.js`, `session-storage.cy.js`, `lesson-editor.cy.js` and `chat-unread.cy.js` sign in for real and talk to that backend.
    - `cy.loginAs(role)` logs in once per seed user and run; the login allows 3 attempts a minute.
    - The session is the httpOnly refresh cookie, which every page load rotates (#149). So the command keeps each role's newest cookie (`cy.task`, after every test) and puts it back for the next one.
  - `session-storage.cy.js` (#149) checks that a reload keeps the user signed in and that logout ends the session, with nothing of the app in `localStorage` or `sessionStorage` throughout (`cy.expectNoAppStorage()`: only Vue Router's scroll positions are allowed, #176). It also checks that the language picked on the login page lands in the cookie `effsync_lang`.
  - `accessibility.cy.js` (issue #47) visits every route against that backend, light and dark on a laptop and light on a phone, and runs axe-core with the WCAG 2.0/2.1 A and AA rules (`cy.checkA11y(label)`). Any violation fails the job, and the log names the rule and the elements.
  - The other specs are fully stubbed: `cy.isolateFromBackend()` turns every unstubbed `/api` call into a network error, and `cy.visitAs(path, user)` opens a page with a fake session (a stubbed `POST /auth/refresh`).
  - Locally: start the backend on the test database and the frontend as in "Screenshots" below, then `npm run test:e2e:dev -- --browser chromium`. For the CI setup, build the frontend with `VITE_API_URL` and `VITE_WS_URL` set, serve it with `npm run preview -- --port 5173`, and run `npm run test:e2e -- --browser chromium`. Cypress's built-in Electron browser may paint no text in headless setups.
  - Page and API must be on the same host: `localhost` here, `127.0.0.1` in CI. The `SameSite=Strict` cookie counts only as same-site there; ports don't matter. Other addresses: `CYPRESS_baseUrl`, `CYPRESS_apiUrl` (`cypress.config.js` hands it to the specs as `Cypress.expose('apiUrl')`); the backend's `FRONTEND_URL` must be the `CYPRESS_baseUrl` origin exactly, or the cookie routes answer 403.

## Checks for the redesign (#147)

| Script | What it does |
|---|---|
| `npm run check:size` | fails when a `.vue` file in `src/` has more than 800 lines |
| `npm run check:colors` | fails when a color literal (hex, `rgb()`, `hsl()`, a named color, also in camelCase style objects) appears outside `src/styles/tokens.css`; comments and `rgb(var(--token))` don't count. There is no baseline (#147 FE17): every color comes from the tokens |
| `npm run check:i18n` | fails when `de.json` and `en.json` differ in their keys or a key is used nowhere. Raw text in templates fails `npm run lint` (ESLint `@intlify/vue-i18n/no-raw-text`, every `.vue` file, no baseline since #147 FE17) |
| `npm run screenshots` | screenshots of routes at 320, 375, 768 and 1440 px in light and dark mode, with a `report.json` on overflow past the right edge, axe-core (WCAG 2.0/2.1 A and AA) and the Tab order |
| `npm run icons` | renders the app icons in `public/icons/` from `public/EffSync.svg` with Playwright's Chromium (#170); run it after a logo change |

All of them run in CI except the screenshots, which need a running backend, and the icons, which are committed.

### Screenshots

The script logs in through the login form as the seed users (`adminadmin`, `alehrerin`, `ffuchs`) and changes their theme setting, so it must run against the **disposable test database**, never the development one.

It logs in once per role. Every page load rotates the httpOnly refresh cookie (#149), so the script keeps each role's newest cookie for the next page; its API calls get their access token through `POST /auth/refresh`, as the app does.

```bash
# 1. the test database (empty on every start) with the schema and the seed
cd backend
docker compose -f docker-compose.test.yml up -d --wait
set -a && . ./.env.test && set +a
npx prisma migrate deploy && npx prisma db seed
npm run build && node dist/src/main.js          # the API on port 3001

# 2. the frontend against it (second terminal)
cd frontend
VITE_API_URL=http://localhost:3001/api VITE_WS_URL=http://localhost:3001 npx vite --port 5173

# 3. the screenshots (third terminal); browsers once: npx playwright install chromium firefox
npm run screenshots -- --routes /login,/dashboard,student:/tasks --out screenshots/my-run
```

Options: `--base` and `--api` (the frontend's and the API's address, by default `http://localhost:5173` and `http://localhost:3001/api`; on the same host, see Cypress above; the backend's `FRONTEND_URL` must be the `--base` origin exactly, or the login gets 403), `--routes` (a path, or `role:path` with the roles `superuser`, `admin`, `teacher`, `student`, or `public` for any path without a login; the default role is `teacher`; `role:path|selector|selector:=text!label` clicks or fills after the load, e.g. to open a dialog, and names the shot; selectors cannot contain `,`, `|` or `!`; the seed users' theme and language are put back afterwards), `--widths`, `--themes`, `--lang de|en`, `--browser firefox`, `--full` (whole page), `--strict` (exit code 1 on overflow, axe violations or focus stops without a visible style). The output folder `screenshots/` is not committed.

## License

MIT, see [`LICENSE`](../LICENSE).
