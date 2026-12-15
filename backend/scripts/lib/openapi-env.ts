/**
 * #180 O4: imported first by export-openapi.ts, before the app's modules.
 * ConfigModule validates these when app.module is imported; nothing connects.
 * NODE_ENV=test keeps a developer's .env out (app.module.ts, ignoreEnvFile),
 * so the export is the same on every machine.
 */
Object.assign(process.env, {
  NODE_ENV: "test",
  DATABASE_URL: "postgresql://openapi:export@localhost:5432/none",
  JWT_SECRET: "openapi-export-placeholder-not-a-secret-0000",
  TWO_FACTOR_ENCRYPTION_KEY: "0".repeat(64),
});
