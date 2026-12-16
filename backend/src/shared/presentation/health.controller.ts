import { Controller, Get, ServiceUnavailableException } from "@nestjs/common";
import {
  ApiOkResponse,
  ApiOperation,
  ApiServiceUnavailableResponse,
  ApiTags,
} from "@nestjs/swagger";
import { SkipThrottle } from "@nestjs/throttler";
import { DatabaseHealth } from "../application/database-health";

/**
 * GET /api/health (#173, D7): public, for the container health check and the
 * deployment's smoke test. It tells only whether the backend and its database
 * answer, nothing about users or the version.
 */
@ApiTags("health")
@Controller("health")
export class HealthController {
  constructor(private readonly database: DatabaseHealth) {}

  @Get()
  @SkipThrottle()
  @ApiOperation({ summary: "Whether the backend and its database answer" })
  @ApiOkResponse({ description: '{ "status": "ok" }' })
  @ApiServiceUnavailableResponse({ description: "The database doesn't answer" })
  async check(): Promise<{ status: "ok" }> {
    if (!(await this.database.reachable())) {
      throw new ServiceUnavailableException("database unreachable");
    }
    return { status: "ok" };
  }
}
