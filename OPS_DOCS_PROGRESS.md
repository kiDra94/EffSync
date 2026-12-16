# Progress: rebuild the operations manual (#180)

The plan and the decisions are in `OPS_DOCS_GOALS.md`.

## 2026-12-15 – O1: Plan

- Branch `180-rebuild-operations-manual` from `development` after #182 was merged (809f3dc4).
- Decisions by the user: TypeDoc (E1); the frontend's `api`, `stores`, `composables` and `utils` (E2); the API reference as our own Markdown pages from `openapi.json` (E3); a role as each runbook's owner (E4). Decisions of mine: commit the generated pages and let CI check them (E5); export OpenAPI in Nest's preview mode (E6).
- Checked first: TypeDoc 0.28.20 supports TypeScript 6.0, which the backend uses. `typedoc-plugin-markdown` 4.14 and `typedoc-vitepress-theme` 1.1 need TypeDoc 0.28. Swagger is already set up in `backend/src/app.setup.ts`, with the CLI plugin that reads the comments.
- Doc comments today: backend about 269 of 313 files. Frontend: `api` 11 of 22 files, `stores` 16 of 21, `composables` 14 of 17, `utils` 18 of 18.

## 2026-12-15 – O2: Diátaxis structure

- The eight pages became 26: an overview, a **tutorial** (first installation, one path from an empty server to a backup), **14 runbooks** (start/stop, update, rollback, backup, restore, reverse proxy, mail, Google sign-in, monitoring, rate limits, move server, reset 2FA, change a secret, troubleshooting) and their index, **6 reference pages** (configuration, services, scheduled jobs, rate limits, health and logs, help API) and **3 explanations** (architecture, security model, backups). Moved with `git mv` where a page kept its role, so the history follows.
- New runbooks that only existed as paragraphs before: rollback, restore (with practising on a test installation), move server, rotate secrets (with ending all sessions), reset 2FA (admin, database, lost key), rate limits (school NAT, a locked account). Every runbook ends with a check.
- Runbooks carry `owner: Operator (school IT)` and `lastChecked: pending` until O6. `RunbookMeta.vue` shows both above the text ("not walked through yet" in the warning colour); looked at in light and dark.
- `scripts/lib/runbooks.mjs` with `node --test` tests (`npm test`): red against an empty stub (4 of 5), then green; mutations caught (`pending` accepted with `--complete`; date only by regex, so 2026-02-30 passed). A date in the future is refused too. `check:pages` reads the runbooks from the sources, since the operations manual is only built on request; `--complete` wants a date, so CI will be red until O6.
- Found while building: `{{ }}` in inline code is a Vue expression in VitePress; the `docker inspect --format` command is now a code block.
- Docs build with `DOCS_OPERATIONS=true` green; `check:pages` green (56 pages, 432 section links, 14 runbooks); with `--complete` only the 14 `pending` dates fail.

## 2026-12-15 – O3: Configuration reference

- `.env.prod.example` got a format the generator reads: `# == Title ==` starts a section, the comment right above a variable describes it, following variables without a comment share it, `# NAME=value` is optional with that default. Its comments now hold what only the hand-written tables said (e.g. `POSTGRES_PASSWORD` is read only when the volume is created, the 64 hex characters of the 2FA key, port 587 vs 465). `EFFSYNC_BIND` and `EFFSYNC_PORT` are commented out now, with the same values as Compose's defaults: no change for an existing `.env.prod`.
- `npm run gen:config` writes `reference/configuration.md` (29 variables, 4 sections); `npm run check:config` writes nothing and fails when the page is out of date, when `docker-compose.prod.yml` takes a variable from `.env.prod` that the example doesn't document, or when the backend reads one that production never sets and that isn't allowed with a reason (`NODE_ENV`, `PORT`, `THROTTLE_TTL`, `UPLOAD_DIR`, the dev and test mail settings).
- **Found by the check:** `EFFSYNC_TAG` (the images' tag in `docker-compose.prod.yml`) was in no example and no manual. Documented now; removing it again makes the check fail.
- Tests (`node --test`): 7 for the parser, the page, and the three readers; red against stubs, then green. Mutations caught: no shared rows, no escaped `|`, no backend check.
- Limit: the backend reader finds `process.env.X`, `config.get("X")` and `config.X`. The `INITIAL_SUPERUSER_*` variables are read through a helper of their own and aren't found that way; Compose sets them, and the example documents them.
- Docs build and `check:pages` green; `docker compose config` reads the new example as before.

## 2026-12-15 – O4: REST API reference

- `backend`: `openApiDocument(app)` in `app.setup.ts` builds the document for Swagger UI and the export alike. `npm run openapi:export` builds (the Swagger CLI plugin reads DTOs and comments only in `nest build`) and runs `scripts/export-openapi.ts`: Nest's preview mode, placeholders for the three required variables and `NODE_ENV=test`, so a developer's `.env` stays out. No database, no server. Two runs give the same file. 154 operations in 19 tags, written to `docs/openapi.json`.
- `docs`: `npm run gen:api` writes `reference/api/index.md` (sign-in, errors, the areas) and one page per tag with each route's anchor, sign-in, parameters, body, answers, and the schemas the page uses (nested ones too), plus the sidebar's entries (`.vitepress/generated/api-sidebar.json`). `npm run check:api` fails on an out-of-date page or a page whose tag is gone.
- Text that VitePress would read as HTML or Vue (`<…>`, `{{ }}`) is escaped, and the headings get their own anchors, since `{id}` at the end of a heading is an attribute in VitePress. Front matter is quoted: the overview's description has a `: `, which broke the build until then.
- Tests: 6 for the generator; red against a stub, then green. Mutations caught: no escaped `{`, no nested schemas, unquoted front matter.
- Checked in the browser: route, parameters, body, answers, the links to the schemas, the outline.
- Coverage of the export: every operation has a summary and a tag, 150 of 154 name their error answers, but only 9 of 111 schema fields and 6 of 114 parameters have a description. To decide with the user.
- Backend lint, `tsc`, knip green; the Swagger e2e suite (3 tests) green after the change to `setupSwagger`.

## 2026-12-15 – O4: descriptions for every field and parameter (E7)

- The user's decision E7, after the first export: the body fields and parameters get descriptions; the success answers stay as they are (they would need DTO classes first).
- A `/** */` comment on each of the 111 DTO fields in 42 files; the Swagger CLI plugin takes it over. Every text checked against the service: some fields are ignored or overwritten by the server (`created_by`, the lock fields, a chat room's `task_id`/`class_id`/`direct_chat_hash`, a chat message's `room_id`/`user_id`), and the text says so. Old `//` comments above a field became its doc comment.
- Path parameters get their text from the path (`/api/tasks/{id}`: the task's id; `{userId}`: the user's id), tested. `subject_id` (notes) and `period` (metrics trends) are plain `@Query("…")` parameters and got an `@ApiQuery` with a description.
- `undocumented(doc)` lists what has no description, tested; `check:api` fails on it. Checked: a field's description removed from `openapi.json` makes it fail.
- Tests: 2 more, red against stubs, then green (20 in docs). A bug the test caught: "classes" became "clas".
- Backend lint, `tsc`, knip, depcruise, 960 unit tests green; e2e for Swagger, notes, notifications, reporting green (17). Docs build, `check:pages`, `check:config`, `check:api` green.

## 2026-12-15 – O5: code reference with TypeDoc (E8)

- TypeDoc 0.28.20 with typedoc-plugin-markdown 4.14.1 and typedoc-vitepress-theme 1.1.4 in `docs/` (TypeScript 6.0.3 as their peer). Configuration in `docs/typedoc/`: `common.json`, one file and one tsconfig per side (the frontend's plain JavaScript with `allowJs`, the `@/` alias), and an intro per side.
- `npm run gen:code` writes `reference/code/{backend,frontend}/`: 309 + 76 pages, one per file, and their sidebars; `check:code` regenerates, compares, and puts the pages back as they were. It fails on an out-of-date page, an export without a doc comment, or any TypeDoc warning (an unknown tag, a broken link).
- No "Defined in file:line": a line moving would change hundreds of pages. Committed (E5), since the docs image is built from `docs/` alone.
- The user's decision E8, after measuring ~1130 gaps: every exported class, function, type, interface, enum and variable needs a comment; methods and properties where the name doesn't say it all. TypeDoc's `notDocumented` with "Function" always demands every method too, so `undocumentedExports` in `scripts/lib/code-reference.mjs` checks the exports, tested against a real TypeDoc run on a fixture.
- 221 doc comments added (145 backend, 76 frontend), each checked against the code; a few corrected after reading it (`todaysLessons` marks only the current lesson; `is_private`). Plus 20 on port methods whose names leave something open (the advisory locks, `completeAll` vs `completeTasks`, the digest's bookkeeping). Old `//` comments above an export became its doc comment; the Roles decorator's explanation moved from `ROLES_KEY` onto `Roles`.
- `@mention`, `@username`, `@word` in comments are tags to TypeDoc: now in backticks (one changes the OpenAPI text, regenerated).
- Found in the build: `"document:<id>"` in a comment is an unclosed tag to Vue (`sanitizeComments`); TypeDoc's table anchors keep `_` (`property-parent_task_id`) where its links don't (`#property-parent-task-id`), and `__transaction` gave `property---transaction`. `finishPage` writes the anchors as the links do and gives each page a description (check:pages needs one). 39 broken anchors before, 0 after.
- Tests: 5 for code-reference (red against stubs, then green; 25 in docs). Mutations: 4 of 6 caught; the 2 surviving were code without effect on the real code (a parent filter, a second signature path), removed.
- `npm audit`: typedoc 0.28.20 depends on minimatch 10.2.6 (GHSA-g3hv-75wg-m249, GHSA-c859-jr93-m5j4, moderate). The patched minimatch 11 lacks `matchOne`, which TypeDoc calls, so an override breaks it. Accepted: TypeDoc runs only at build time on our own glob patterns, doesn't call `escape()`, and is not in the served image. To revisit with the next TypeDoc release.
- The build with the operations manual: 462 pages, 33 s (7 s before); without it unchanged (3 s, no code pages). `check:pages`: 9480 section links. The search finds `useTaskFilters`. Checked in the browser.
- Green: docs tests, check:code, check:api, check:config, build, check:pages; backend lint, tsc, knip, 960 unit tests; frontend lint, 1298 unit tests.

## 2026-12-15 – O6: tutorial and the 14 runbooks walked through

On the local production stack (`docker-compose.prod.yml`, a fresh `.env.prod` with new secrets, deleted afterwards), behind a TLS proxy on `https://localhost:8443` (Caddy with its internal CA, later nginx with a self-signed certificate), mail to Mailpit, the browser steps with Playwright, 2FA codes from otplib. `lastChecked: 2026-12-15` on all 14.

Found and fixed:

- **Tutorial, step 5.3:** removing only `INITIAL_SUPERUSER_PASSWORD` stops the backend (`Set all of … or none`), and with it every sign-in ("Etwas ist schiefgelaufen"). Now: empty all three. Same in `.env.prod.example` (and so the configuration reference) and a row in troubleshooting.
- **Tutorial, step 3:** a failing backend ends `up` with `dependency failed to start: … is unhealthy`; the tutorial now names that line and says to run `up` again after the fix.
- **Rollback:** the old order restored the dump and then started the backend that was still running, the new one, which migrated the dump forward again (41 migrations instead of 40) before the old version started. Tested with the real cycle: version 36836ec5 (40 migrations) with data, backup, update to this branch (41), rollback. Now: build the old version, stop the backend, restore, `up`; the database ends at 40 migrations with the data from before the update. The restore page points there.
- **Reverse proxy:** the nginx example had no server on port 80, but the check expects a redirect to HTTPS. Added; config tested with `nginx -t`, HSTS, 413 above 26 MB, live chat with WebSocket `101`.
- **Change a secret:** tokens of the old `JWT_SECRET` stop working at once, not within 15 minutes (a signed-in browser kept working); after "end all sessions", a reload leads to sign-in at once.
- **Rate limits:** in nginx's log the first address is the proxy, the client is the last field (`X-Forwarded-For`).
- **Troubleshooting, 2FA:** with another `TWO_FACTOR_ENCRYPTION_KEY` the code step answers 500 ("Etwas ist schiefgelaufen"), log `Unsupported state or unable to authenticate data`. Named now.

Walked through as written, no change: start-stop (status, restart, logs, psql, down/up keeps the volumes), backup (dump, uploads archive, retention deletes a dump older than 14 days, the script without Docker against the test database, read only), restore (a wrong confirmation changes nothing; marker gone afterwards; download of a document from the restored database), update, move (fresh volumes and a new `POSTGRES_PASSWORD`), mail (Mailpit got the reset mail, the log line as quoted), reset-2fa (in the app as admin: An → Aus, sign-in without a code; SQL `DELETE 1` / `DELETE 0`; key lost), rate-limits (account locked after 5, `ACCOUNT_LOCKED`, address limit at 20, restart unlocks, `AUTH_THROTTLE_LIMIT=60` lets 30 through), monitoring (health 503 with the database stopped), troubleshooting (only `/help/` 502 with docs stopped; every quoted message exists in the code).

Not possible here, simulated: Google sign-in up to the redirect (its `redirect_uri` is `PUBLIC_URL/api/auth/google/callback`; one strategy, one callback), not the console or a real Google account; TLS with real certificates (Caddy's internal CA and a self-signed one instead); `/etc/docker/daemon.json` and restarting Docker not touched on this machine: the inspect check tested on a container started with the same log options (`{json-file map[max-file:5 max-size:10m]}`).

Docs: build, `check:config`, `check:pages --complete` (now green: 14 runbooks with a date).

## 2026-12-15 – O7: CI, docs, checks

- CI's docs job now also runs the docs tests, `check:config`, the OpenAPI export from the backend compared with the committed `docs/openapi.json` (`git diff --exit-code`), `check:api` and `check:code`, before the build and `check:pages --complete`. It installs the backend's and the frontend's packages for that (without Cypress's binary). Tried on a fresh clone of the branch with `npm ci` everywhere: every step green, the export byte for byte the committed one.
- `docs/README.md`: the operations manual's structure, the runbooks' front matter, and a table of the generated references (source, generate, check). README.md and README.de.md describe the rebuilt manual.
- Found with the docs image (`DOCS_OPERATIONS=true`, served and requested): every runbook said "not walked through yet" despite its date. YAML reads an unquoted `2026-12-15` as a Date, and the page data carries it as `2026-12-15T00:00:00.000Z`, which the component's pattern refused; `check:pages` reads the front matter as text and so didn't see it. `RunbookMeta.vue` takes both now; the built pages show the date.
- Green: docs tests (25), check:config, check:api, check:code, build, check:pages --complete (462 pages, 14 runbooks with a date); the docs image builds and serves the tutorial, the runbooks, the configuration, the API and the code pages.

## 2026-12-17 – Manual check

- The user went through the operations manual in the docs dev server (`DOCS_OPERATIONS=true`): the tutorial, the runbooks with owner and date, the REST API and code references, search and dark mode. Passed.
