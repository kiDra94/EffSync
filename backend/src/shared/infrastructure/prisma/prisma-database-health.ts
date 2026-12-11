import { Injectable } from "@nestjs/common";
import { DatabaseHealth } from "../../application/database-health";
import { PrismaService } from "./prisma.service";

/** DatabaseHealth on Prisma: a `SELECT 1`. */
@Injectable()
export class PrismaDatabaseHealth extends DatabaseHealth {
  constructor(private readonly prisma: PrismaService) {
    super();
  }

  async reachable(): Promise<boolean> {
    try {
      await this.prisma.$queryRaw`SELECT 1`;
      return true;
    } catch {
      return false;
    }
  }
}
