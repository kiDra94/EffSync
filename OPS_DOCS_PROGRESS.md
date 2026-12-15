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
