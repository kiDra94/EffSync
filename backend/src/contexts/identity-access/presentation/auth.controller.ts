import {
  ApiBearerAuth,
  ApiOperation,
  ApiTags,
  ApiUnauthorizedResponse,
} from "@nestjs/swagger";
import {
  Controller,
  Post,
  Body,
  UseGuards,
  Get,
  Req,
  Res,
  HttpCode,
  HttpStatus,
  UnauthorizedException,
} from "@nestjs/common";
import { AuthService, GoogleUser } from "../application/auth.service";
import { SessionService } from "../application/session.service";
import { PasswordResetService } from "../application/password-reset.service";
import { TwoFactorService } from "../application/two-factor.service";
import type { UserWithRoles } from "../application/ports/identity-records";
import type { AuthenticatedRequest } from "./security/authenticated-request";
import type { Request, Response } from "express";
import { CreateUserDto } from "./dto/create-user.dto";
import { LoginDto } from "./dto/login.dto";
import { RefreshTokenDto } from "./dto/refresh-token.dto";
import { ForgotPasswordDto } from "./dto/forgot-password.dto";
import { NewPasswordDto } from "./dto/new-password.dto";
import { ChangePasswordDto } from "./dto/change-password.dto";
import {
  PasswordChangeGuard,
  type PasswordChangeRequest,
} from "./security/password-change.guard";
import { JwtAuthGuard } from "./security/jwt-auth.guard";
import { LocalAuthGuard } from "./security/local-auth.guard";
import { GoogleAuthGuard } from "./security/google-auth.guard";
import { GoogleResetAuthGuard } from "./security/google-reset-auth.guard";
import { Throttle } from "@nestjs/throttler";
import { frontendUrl } from "../../../shared/application/frontend-url";
import {
  assertFrontendOrigin,
  clearRefreshCookie,
  refreshCookieOf,
  setRefreshCookie,
} from "./security/refresh-cookie";

@ApiTags("auth")
@Controller("auth")
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly sessions: SessionService,
    private readonly passwordReset: PasswordResetService,
    private readonly twoFactor: TwoFactorService,
  ) {}

  @Throttle({ default: { limit: 3, ttl: 60000 } })
  @ApiOperation({ summary: "Register an account (default role Student)" })
  @Post("register")
  register(@Body() CreateUserDto: CreateUserDto) {
    return this.authService.register(CreateUserDto);
  }

  // LocalAuthGuard checks username-or-e-mail and password (T116, T49);
  // the DTO keeps the body validated and documented
  @Throttle({ default: { limit: 3, ttl: 60000 } })
  @UseGuards(LocalAuthGuard)
  @ApiOperation({
    summary:
      "Sign in with username or e-mail; returns access and refresh token, or a 2FA challenge",
  })
  @Post("login")
  async login(
    @Req() req: { user: UserWithRoles },
    @Body() _credentials: LoginDto,
    @Res({ passthrough: true }) res: Response,
  ) {
    // UC-01b (M32): with 2FA on, the tokens wait for the code
    if (await this.twoFactor.isEnabled(req.user.user_id)) {
      return {
        two_factor_required: true,
        challenge_token: this.twoFactor.challenge(req.user.user_id),
      };
    }
    // T51: a 15-minute access token plus a 7-day refresh token, which also
    // goes into the httpOnly cookie (#149)
    const refreshToken = await this.sessions.start(req.user.user_id);
    setRefreshCookie(res, refreshToken);
    return { ...this.authService.issueToken(req.user), refreshToken };
  }

  // T51, decision Q8b: rotates the refresh token; an old one gets 401
  @ApiOperation({
    summary: "Renew the access token with a refresh token (rotates it)",
  })
  // #149: the cookie first (only from FRONTEND_URL, decision C2), else the
  // body. A refused token leaves the cookie alone: a parallel refresh may have
  // just set the rotated one, and a server error must not end the session
  @Post("refresh")
  async refresh(
    @Req() req: Request,
    @Body() body: RefreshTokenDto,
    @Res({ passthrough: true }) res: Response,
  ) {
    const refreshToken = this.refreshTokenOf(req, body);
    if (!refreshToken) {
      throw new UnauthorizedException();
    }
    const tokens = await this.sessions.refresh(refreshToken);
    setRefreshCookie(res, tokens.refreshToken);
    return tokens;
  }

  // T123: revokes the current session only
  @ApiOperation({ summary: "End the session of this refresh token" })
  @Post("logout")
  @HttpCode(HttpStatus.NO_CONTENT)
  async logout(
    @Req() req: Request,
    @Body() body: RefreshTokenDto,
    @Res({ passthrough: true }) res: Response,
  ) {
    const refreshToken = this.refreshTokenOf(req, body);
    if (refreshToken) {
      await this.sessions.logout(refreshToken);
    }
    clearRefreshCookie(res);
  }

  /** The cookie's token, checked against the Origin (T13), or the body's. */
  private refreshTokenOf(req: Request, body: RefreshTokenDto) {
    const fromCookie = refreshCookieOf(req);
    if (fromCookie) {
      assertFrontendOrigin(req);
      return fromCookie;
    }
    return body.refreshToken;
  }

  @UseGuards(GoogleAuthGuard)
  @ApiOperation({ summary: "Start the Google sign-in" })
  @Get("google")
  async googleAuth() {
    // Starts the Google OAuth flow
  }

  @UseGuards(GoogleResetAuthGuard)
  @ApiOperation({ summary: "Start the Google sign-in to set a new password" })
  @Get("google/reset-password")
  async googleResetPassword() {
    // Starts Google OAuth with state=reset-password
  }

  @UseGuards(GoogleAuthGuard)
  @ApiOperation({
    summary: "Google sign-in callback; redirects to the frontend",
  })
  @Get("google/callback")
  async googleAuthCallback(
    @Req() req: Request & { user: GoogleUser },
    @Res() res: Response,
  ) {
    const state = req.query?.state;

    // decision Q9: the tokens travel in the URL fragment, which never reaches a
    // server or proxy log; the frontend loads the user from GET /auth/profile
    if (state === "reset-password") {
      // only for setting a new password: a reset token, no session (review M32)
      const token = await this.passwordReset.tokenFor(req.user.userId);
      res.redirect(`${frontendUrl()}/reset-password#token=${token}`);
    } else if (await this.twoFactor.isEnabled(req.user.userId)) {
      // UC-01b (review M32): with 2FA on, Google sign-in asks for the code too
      const challenge = this.twoFactor.challenge(req.user.userId);
      // #149: another user's session cookie in this browser must not come
      // back while this one is at the code step (the cross-site redirect from
      // Google doesn't carry the strict cookie, so it can only be cleared)
      clearRefreshCookie(res);
      res.redirect(`${frontendUrl()}/auth-callback#challenge=${challenge}`);
    } else {
      // M12: a sign-in starts a session like the local login
      const token = this.authService.generateJwtFromGoogleUser(req.user);
      const refreshToken = await this.sessions.start(req.user.userId);
      setRefreshCookie(res, refreshToken);
      res.redirect(
        `${frontendUrl()}/auth-callback#token=${token}&refreshToken=${refreshToken}`,
      );
    }
  }

  // T52: always 204, so the answer doesn't reveal whether the address exists
  @Throttle({ default: { limit: 3, ttl: 60000 } })
  @ApiOperation({
    summary:
      "Send a password-reset mail (same answer whether the account exists)",
  })
  @Post("forgot-password")
  @HttpCode(HttpStatus.NO_CONTENT)
  async forgotPassword(@Body() body: ForgotPasswordDto) {
    await this.passwordReset.requestReset(body.email);
  }

  // only a reset token, from the e-mail link or the Google reset path
  // (review M27: no access token); the change ends all of the user's sessions
  @ApiBearerAuth()
  @ApiUnauthorizedResponse({ description: "Kein oder ungültiges Token" })
  @UseGuards(PasswordChangeGuard)
  @ApiOperation({ summary: "Set a new password with a reset token" })
  @Post("set-new-password")
  async setNewPassword(
    @Req() req: PasswordChangeRequest,
    @Body() body: NewPasswordDto,
  ) {
    await this.passwordReset.changePassword(req.user.userId, body.password);
    return { message: "Passwort erfolgreich geändert" };
  }

  // T47 (M27): in the profile, with the current password; as a reset, it
  // ends all sessions, and this one gets new tokens so it stays signed in.
  // 3 a minute like the login, against guessing with a stolen token
  @Throttle({ default: { limit: 3, ttl: 60000 } })
  @ApiBearerAuth()
  @ApiUnauthorizedResponse({ description: "Kein oder ungültiges Token" })
  @UseGuards(JwtAuthGuard)
  @ApiOperation({
    summary: "Change the own password with the current one",
    description:
      "400 for a wrong current password; ends all sessions and returns new tokens for this one.",
  })
  @Post("change-password")
  async changePassword(
    @Req() req: AuthenticatedRequest,
    @Body() body: ChangePasswordDto,
    @Res({ passthrough: true }) res: Response,
  ) {
    const userId = req.user.userId;
    await this.passwordReset.changeOwnPassword(
      userId,
      body.current_password,
      body.new_password,
    );
    // the access token first: if it fails, no session and no cookie are left
    const access = await this.authService.issueTokenFor(userId);
    const refreshToken = await this.sessions.start(userId);
    setRefreshCookie(res, refreshToken);
    return { ...access, refreshToken };
  }

  @ApiBearerAuth()
  @ApiUnauthorizedResponse({ description: "Kein oder ungültiges Token" })
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: "The signed-in user's profile" })
  @Get("profile")
  getProfile(@Req() req: AuthenticatedRequest) {
    return req.user;
  }
}
