import { Injectable, OnModuleInit, OnModuleDestroy } from "@nestjs/common";
import { PrismaClient } from "@prisma/client";
import { Pool } from "pg";
import { PrismaPg } from "@prisma/adapter-pg";

/**
 * #174 SR1: a user's password hash and Google id never leave the database
 * unless a query asks for them (`omit: { password_hash: false }`), so an
 * `include: { users: true }` can't leak them into an answer.
 */
const USER_SECRETS_OMITTED = {
  users: { password_hash: true, google_id: true },
} as const;

type PrismaOptions = {
  adapter: PrismaPg;
  omit: typeof USER_SECRETS_OMITTED;
};

/**
 * The Prisma client on a pg pool; a user's password hash and Google id stay out
 * of every answer unless a query asks for them.
 */
@Injectable()
export class PrismaService
  extends PrismaClient<PrismaOptions>
  implements OnModuleInit, OnModuleDestroy
{
  constructor() {
    const pool = new Pool({ connectionString: process.env.DATABASE_URL });
    // without disposeExternalPool, $disconnect leaves the pool open and its
    // idle clients keep the process alive (E2E open-handle warning, M3)
    const adapter = new PrismaPg(pool, { disposeExternalPool: true });
    super({ adapter, omit: USER_SECRETS_OMITTED });
  }

  async onModuleInit() {
    try {
      await this.$connect();
      console.log("✅ Database connected successfully.");
    } catch (error) {
      console.error(
        "❌ Database connection failed:",
        error instanceof Error ? error.message : error,
      );
      throw error;
    }
  }

  async onModuleDestroy() {
    await this.$disconnect();
  }
}
