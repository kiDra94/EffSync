import {
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Req,
  UseGuards,
} from "@nestjs/common";
import {
  ApiBearerAuth,
  ApiNotFoundResponse,
  ApiOperation,
  ApiTags,
  ApiUnauthorizedResponse,
} from "@nestjs/swagger";
import type { Request } from "express";
import {
  SessionService,
  type SessionView,
} from "../application/session.service";
import type { AuthenticatedRequest } from "./security/authenticated-request";
import { JwtAuthGuard } from "./security/jwt-auth.guard";
import { refreshCookieOf } from "./security/refresh-cookie";

/**
 * #165: the own active sessions in the profile. Under /auth (decision D1),
 * because the browser sends the refresh cookie only there and the list needs
 * it to mark "dieses Gerät". Both routes need the Bearer token, so the CSRF
 * protection by design holds (T13).
 */
@ApiTags("auth")
@Controller("auth/sessions")
export class SessionsController {
  constructor(private readonly sessions: SessionService) {}

  // the cookie only marks the current session and changes nothing, so a GET
  // without an Origin check is fine; SameSite=Strict keeps it off other sites
  @ApiBearerAuth()
  @ApiUnauthorizedResponse({ description: "Kein oder ungültiges Token" })
  @UseGuards(JwtAuthGuard)
  @ApiOperation({
    summary:
      "The own active sessions: device, start, last use, and which one is this browser's",
  })
  @Get()
  list(@Req() req: AuthenticatedRequest & Request): Promise<SessionView[]> {
    return this.sessions.list(req.user.userId, refreshCookieOf(req));
  }

  @ApiBearerAuth()
  @ApiUnauthorizedResponse({ description: "Kein oder ungültiges Token" })
  @UseGuards(JwtAuthGuard)
  @ApiNotFoundResponse({
    description: "Keine aktive eigene Sitzung mit dieser ID",
  })
  @ApiOperation({
    summary:
      "Sign one of the own sessions out; its refresh cookie stops working",
  })
  @Delete(":id")
  @HttpCode(HttpStatus.NO_CONTENT)
  async revoke(
    @Req() req: AuthenticatedRequest,
    @Param("id", new ParseUUIDPipe()) id: string,
  ) {
    await this.sessions.revoke(req.user.userId, id);
  }
}
