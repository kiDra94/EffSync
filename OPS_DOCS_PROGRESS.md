# Progress: rebuild the operations manual (#180)

The plan and the decisions are in `OPS_DOCS_GOALS.md`.

## 2026-12-15 – O1: Plan

- Branch `180-rebuild-operations-manual` from `development` after #182 was merged (809f3dc4).
- Decisions by the user: TypeDoc (E1); the frontend's `api`, `stores`, `composables` and `utils` (E2); the API reference as our own Markdown pages from `openapi.json` (E3); a role as each runbook's owner (E4). Decisions of mine: commit the generated pages and let CI check them (E5); export OpenAPI in Nest's preview mode (E6).
- Checked first: TypeDoc 0.28.20 supports TypeScript 6.0, which the backend uses. `typedoc-plugin-markdown` 4.14 and `typedoc-vitepress-theme` 1.1 need TypeDoc 0.28. Swagger is already set up in `backend/src/app.setup.ts`, with the CLI plugin that reads the comments.
- Doc comments today: backend about 269 of 313 files. Frontend: `api` 11 of 22 files, `stores` 16 of 21, `composables` 14 of 17, `utils` 18 of 18.
