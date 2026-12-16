/**
 * #180 O4 (OPS_DOCS_GOALS.md, E6): writes the API's OpenAPI document for the
 * operations manual, without a database and without starting the server:
 * Nest's preview mode builds the module graph but instantiates nothing.
 * Runs from dist/, because the Swagger CLI plugin (nest-cli.json) adds the
 * DTOs' properties and the comments only when nest builds.
 *
 *   npm run openapi:export            writes ../docs/openapi.json
 *   npm run openapi:export -- <file>  writes <file>
 */
// first: the placeholders the app's configuration wants on import
import "./lib/openapi-env";
import { NestFactory } from "@nestjs/core";
import { writeFileSync } from "fs";
import { resolve } from "path";
import { AppModule } from "../src/app.module";
import { openApiDocument } from "../src/app.setup";

async function main() {
  const app = await NestFactory.create(AppModule, {
    preview: true,
    abortOnError: false,
    logger: ["error"],
  });
  app.setGlobalPrefix("api");
  const document = openApiDocument(app);
  await app.close();

  const target = resolve(
    process.argv[2] ?? `${__dirname}/../../../docs/openapi.json`,
  );
  writeFileSync(target, `${JSON.stringify(document, null, 2)}\n`);
  const operations = Object.values(document.paths).reduce(
    (count, path) => count + Object.keys(path).length,
    0,
  );
  console.log(`${operations} operations written to ${target}`);
}

void main();
