import { Module } from "@nestjs/common";
import { DatabaseHealth } from "./application/database-health";
import { PrismaDatabaseHealth } from "./infrastructure/prisma/prisma-database-health";
import { PrismaModule } from "./infrastructure/prisma/prisma.module";
import { HealthController } from "./presentation/health.controller";

/** GET /api/health (#173, D7). */
@Module({
  imports: [PrismaModule],
  controllers: [HealthController],
  providers: [{ provide: DatabaseHealth, useClass: PrismaDatabaseHealth }],
})
export class HealthModule {}
