/**
 * #161 P7: one digest run now, for checking the mail in Mailpit instead of
 * waiting for 07:00. The windows and last_digest_at work as in the real run.
 *
 *   npm run digest:now               daily digests (weekly ones on Mondays)
 *   npm run digest:now -- --monday   the weekly digests too
 */
import { NestFactory } from "@nestjs/core";
import { AppModule } from "../src/app.module";
import { DigestService } from "../src/contexts/notifications/application/digest.service";

// any Monday will do: the date only decides who is due
const A_MONDAY = new Date("2024-01-01T08:00:00Z");

async function main() {
  const app = await NestFactory.createApplicationContext(AppModule, {
    logger: ["error", "warn"],
  });
  try {
    const today = process.argv.includes("--monday") ? A_MONDAY : new Date();
    const sent = await app.get(DigestService).sendDue(today);
    console.log(`${sent} digest(s) sent`);
  } finally {
    await app.close();
  }
}

void main();
