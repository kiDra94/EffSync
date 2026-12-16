import {
  ApiBearerAuth,
  ApiCookieAuth,
  ApiForbiddenResponse,
  ApiOperation,
  ApiTags,
  ApiUnauthorizedResponse,
} from "@nestjs/swagger";
import { AuthThrottle } from "./security/auth-throttle";
import {
  Controller,
  Post,
  Body,
  UseGuards,
  UseFilters,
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
import {
  REGISTRATION_ACCEPTED,
  RegistrationService,
} from "../application/registration.service";
import type { UserWithRoles } from "../application/ports/identity-records";
import type { AuthenticatedRequest } from "./security/authenticated-request";
import type { Request, Response } from "express";
import { CreateUserDto } from "./dto/create-user.dto";
import { LoginDto } from "./dto/login.dto";
import { ForgotPasswordDto } from "./dto/forgot-password.dto";
import { VerifyEmailDto } from "./dto/verify-email.dto";
import { NewPasswordDto } from "./dto/new-password.dto";
import { ChangePasswordDto } from "./dto/change-password.dto";
import {
  PasswordChangeGuard,
  type PasswordChangeRequest,
} from "./security/password-change.guard";
import { JwtAuthGuard } from "./security/jwt-auth.guard";
import { LocalAuthGuard } from "./security/local-auth.guard";
import {
  GoogleAuthGuard,
  GoogleCallbackGuard,
  type GoogleCallbackRequest,
  GoogleStateGuard,
} from "./security/google-auth.guard";
import { GoogleCallbackFilter } from "./security/google-callback.filter";
import { GoogleResetAuthGuard } from "./security/google-reset-auth.guard";

import { frontendUrl } from "../../../shared/application/frontend-url";
import {
  assertFrontendOrigin,
  clearRefreshCookie,
  rejectForeignOrigin,
  refreshCookieOf,
  setRefreshCookie,
} from "./security/refresh-cookie";

/**
 * The routes of /api/auth: register, confirm the e-mail, sign in with a
 * password or Google, two-factor, refresh, sign out, and the password routes.
 */
@ApiTags("auth")
@Controller("auth")
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly sessions: SessionService,
    private readonly passwordReset: PasswordResetService,
    private readonly twoFactor: TwoFactorService,
    private readonly registration: RegistrationService,
  ) {}

  // #174 SR10 (L3, decision S8): always 202 with the same body, whether the
  // e-mail is free or not; the mail tells the two apart. A taken username
  // is a 409
  @AuthThrottle()
  @ApiOperation({
    summary:
      "Register an account (default role Student); it signs in once the e-mail is confirmed",
  })
  @Post("register")
  @HttpCode(HttpStatus.ACCEPTED)
  async register(@Body() dto: CreateUserDto) {
    await this.registration.register(dto);
    return REGISTRATION_ACCEPTED;
  }

  @ApiUnauthorizedResponse({ description: "Ungültiger oder abgelaufener Link" })
  @ApiOperation({ summary: "Confirm the e-mail address with the mail's token" })
  @Post("verify-email")
  @HttpCode(HttpStatus.NO_CONTENT)
  async verifyEmail(@Body() body: VerifyEmailDto) {
    await this.registration.verifyEmail(body.token);
  }

  // LocalAuthGuard checks username-or-e-mail and password (T116, T49);
  // the DTO keeps the body validated and documented
  @AuthThrottle()
  @UseGuards(LocalAuthGuard)
  @ApiOperation({
    summary:
      "Sign in with username or e-mail; returns the access token and sets the refresh cookie, or a 2FA challenge",
  })
  @Post("login")
  async login(
    @Req() req: Pick<Request, "headers"> & { user: UserWithRoles },
    @Body() _credentials: LoginDto,
    @Res({ passthrough: true }) res: Response,
  ) {
    // login CSRF (decision C6): ForeignOriginMiddleware refused another
    // site's login already, before the guards (#174 SR12)
    // #174 SR10: an unconfirmed account gets the link again and a 403
    this.registration.assertConfirmed(req.user);
    // UC-01b (M32): with 2FA on, the tokens wait for the code
    if (await this.twoFactor.isEnabled(req.user.user_id)) {
      return {
        two_factor_required: true,
        challenge_token: this.twoFactor.challenge(req.user.user_id),
      };
    }
    // T51: a 15-minute access token; the 7-day refresh token goes only into
    // the httpOnly cookie (#149), never into an answer
    const { access, refreshToken } = await this.sessions.signIn(
      req.user.user_id,
      req.headers["user-agent"],
    );
    setRefreshCookie(res, refreshToken);
    return access;
  }

  // T51, decision Q8b: rotates the refresh token; an old one gets 401.
  // #149: only the cookie, only from FRONTEND_URL (decision C2); a body is
  // ignored (decision P2). A refused token leaves the cookie alone: a parallel
  // refresh may have just set the rotated one, and a server error must not
  // end the session
  @ApiCookieAuth("refresh-cookie")
  @ApiUnauthorizedResponse({
    description: "Kein oder ungültiges Refresh-Cookie",
  })
  @ApiForbiddenResponse({ description: "Origin ist nicht FRONTEND_URL" })
  @ApiOperation({
    summary:
      "Renew the access token with the refresh cookie (rotates the cookie)",
  })
  @Post("refresh")
  async refresh(
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ) {
    const refreshToken = this.refreshTokenOf(req);
    if (!refreshToken) {
      throw new UnauthorizedException();
    }
    const { token, refreshToken: rotated } = await this.sessions.refresh(
      refreshToken,
      req.headers["user-agent"],
    );
    setRefreshCookie(res, rotated);
    return { token };
  }

  // T123: revokes the current session only and clears its cookie
  @ApiCookieAuth("refresh-cookie")
  @ApiForbiddenResponse({ description: "Origin ist nicht FRONTEND_URL" })
  @ApiOperation({ summary: "End the session of the refresh cookie" })
  @Post("logout")
  @HttpCode(HttpStatus.NO_CONTENT)
  async logout(@Req() req: Request, @Res({ passthrough: true }) res: Response) {
    const refreshToken = this.refreshTokenOf(req);
    if (refreshToken) {
      await this.sessions.logout(refreshToken);
    }
    clearRefreshCookie(res);
  }

  /** The cookie's refresh token, accepted only from the frontend (T13). */
  private refreshTokenOf(req: Request) {
    const fromCookie = refreshCookieOf(req);
    if (fromCookie) {
      assertFrontendOrigin(req);
    }
    return fromCookie;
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
    // Starts Google OAuth; the state cookie says "reset" (#152)
  }

  // #152 (G14, decision C2): the state check runs first, so another person's
  // callback URL (login CSRF) is refused before its code reaches Google
  @UseGuards(GoogleStateGuard, GoogleCallbackGuard)
  @UseFilters(GoogleCallbackFilter)
  @ApiOperation({
    summary:
      "Google sign-in callback; sets the refresh cookie and redirects to the frontend",
  })
  @Get("google/callback")
  async googleAuthCallback(
    @Req() req: GoogleCallbackRequest & { user: GoogleUser },
    @Res() res: Response,
  ) {
    // decision Q9: a reset token or 2FA challenge travels in the URL fragment,
    // which never reaches a server or proxy log. #149: a session travels only
    // as the httpOnly cookie; the frontend takes its access token from it
    // #152 risk R1: the mode comes from the state cookie, never from the URL
    if (req.oauthMode === "reset") {
      // only for setting a new password: a reset token, no session (review M32)
      const token = await this.passwordReset.tokenFor(req.user.userId);
      // #179 (D3): "via" lets the page say that Google confirmed the user
      res.redirect(`${frontendUrl()}/reset-password#token=${token}&via=google`);
    } else if (await this.twoFactor.isEnabled(req.user.userId)) {
      // UC-01b (review M32): with 2FA on, Google sign-in asks for the code too
      const challenge = this.twoFactor.challenge(req.user.userId);
      // #149: another user's session cookie in this browser must not come
      // back while this one is at the code step (the cross-site redirect from
      // Google doesn't carry the strict cookie, so it can only be cleared)
      clearRefreshCookie(res);
      res.redirect(`${frontendUrl()}/auth-callback#challenge=${challenge}`);
    } else {
      // M12: a sign-in starts a session like the local login; a failure
      // reaches GoogleCallbackFilter, which sends it back to the login (#152)
      setRefreshCookie(
        res,
        await this.sessions.start(req.user.userId, req.headers["user-agent"]),
      );
      res.redirect(`${frontendUrl()}/auth-callback`);
    }
  }

  // T52: always 204, so the answer doesn't reveal whether the address exists
  @AuthThrottle()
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
  @AuthThrottle()
  @ApiBearerAuth()
  @ApiUnauthorizedResponse({ description: "Kein oder ungültiges Token" })
  @UseGuards(JwtAuthGuard)
  @ApiOperation({
    summary: "Change the own password with the current one",
    description:
      "400 for a wrong current password; ends all sessions, returns a new access token and sets a new refresh cookie for this one.",
  })
  @Post("change-password")
  async changePassword(
    @Req() req: AuthenticatedRequest & Pick<Request, "headers">,
    @Body() body: ChangePasswordDto,
    @Res({ passthrough: true }) res: Response,
  ) {
    // decision C6: the answer sets the session cookie
    rejectForeignOrigin(req);
    const userId = req.user.userId;
    await this.passwordReset.changeOwnPassword(
      userId,
      body.current_password,
      body.new_password,
    );
    // the access token first: if it fails, no session and no cookie are left
    const { access, refreshToken } = await this.sessions.signIn(
      userId,
      req.headers["user-agent"],
    );
    setRefreshCookie(res, refreshToken);
    return access;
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
