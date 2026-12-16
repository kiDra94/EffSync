import { INestApplication } from "@nestjs/common";
import { createHash } from "node:crypto";
import { PrismaService } from "../../src/shared/infrastructure/prisma/prisma.service";

/** #165: user agents for the tests and the device labels they give. */
export const FIREFOX_LINUX =
  "Mozilla/5.0 (X11; Linux x86_64; rv:133.0) Gecko/20100101 Firefox/133.0";
export const CHROME_WINDOWS =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";

/** The stored row of a refresh token, found by its hash. */
export function sessionRow(app: INestApplication, refreshToken: string) {
  return app.get(PrismaService).refresh_tokens.findUniqueOrThrow({
    where: {
      token_hash: createHash("sha256").update(refreshToken).digest("hex"),
    },
  });
}
