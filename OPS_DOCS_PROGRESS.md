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
