# Docker Progress – EffSync

Log of issue #173 (plan: [DOCKER_GOALS.md](DOCKER_GOALS.md)).

## 2026-12-11 – DK1: Backend for production

**Done:**
- `GET /api/health` (D7):
  - `HealthController` with the `DatabaseHealth` port and `PrismaDatabaseHealth` (`SELECT 1`), in the new `HealthModule`
  - public, `@SkipThrottle`, 200 `{ status: "ok" }` or 503; Swagger tag "Health Check"
- `TRUST_PROXY` (D6): `trustProxyHops()` reads the number of proxies (default 1) and refuses anything else; `app.setup.ts` uses it in production.
- Production bootstrap (D4), `node dist/src/bootstrap`:
  - `bootstrapBaseData()` creates the missing permissions and roles (in the seed's order, so a new server's role IDs match it), each new role with its defaults, and the first Superuser while nobody has that role
  - it never deletes or changes a row, and runs under an advisory lock (173)
  - `readInitialSuperuser()` reads `INITIAL_SUPERUSER_USERNAME`, `_EMAIL`, `_PASSWORD` (and optional `_FIRSTNAME`, `_LASTNAME`): all three or none, with the app's own length rules, and not the example password
- The permission list moved from `prisma/seed.ts` to `identity-access/domain/permission-catalog.ts` (`PERMISSIONS`), which the seed and the bootstrap share.
- `prisma` and `dotenv` moved to `dependencies` (the container runs `prisma migrate deploy`; `main.ts` imports `dotenv`). npm 11 rewrote the lockfile's dev flags and dropped the optional `@emnapi` wasm fallbacks, which no supported platform installs.

**Tests:**
- Unit:
  - `permission-catalog.spec.ts` (names unique, every role default listed, flags)
  - `initial-superuser.spec.ts` (none, all, partial, invalid values, the example password)
  - `trust-proxy.spec.ts`
  - `health.controller.spec.ts`
- e2e:
  - `production-bootstrap.e2e-spec.ts` runs on its own database `effsync_bootstrap_test`, migrated from scratch: first run, role order, a second run that changes nothing and keeps a removed role permission, a taken username or e-mail, no configured Superuser
  - `health.e2e-spec.ts`

**Verified:**
- backend `lint:check`, `knip`, `depcruise`, the context cycles, `tsc` and `build` green
- unit 885, e2e 277 green
- the dev seed runs with the shared list (against the test database)

**Review:** the `code-review` run stopped at the usage limit; the diff was read by hand without findings. The full review runs in DK4 over all of #173.
