import { ForbiddenException } from "@nestjs/common";
import { Test, TestingModule } from "@nestjs/testing";
import { AuthController } from "./auth.controller";
import { AuthService } from "../application/auth.service";
import { SessionService } from "../application/session.service";
import { PasswordResetService } from "../application/password-reset.service";
import { TwoFactorService } from "../application/two-factor.service";
import {
  REGISTRATION_ACCEPTED,
  RegistrationService,
} from "../application/registration.service";

describe("AuthController", () => {
  const UA =
    "Mozilla/5.0 (X11; Linux x86_64; rv:133.0) Gecko/20100101 Firefox/133.0";
  let controller: AuthController;

  const mockRegistration = {
    register: jest.fn().mockResolvedValue(undefined),
    verifyEmail: jest.fn().mockResolvedValue(undefined),
    assertConfirmed: jest.fn(),
  };
  const mockAuthService = {
    login: jest.fn(),
    issueToken: jest.fn(),
  };
  const mockPasswordReset = {
    requestReset: jest.fn(),
    changePassword: jest.fn(),
    tokenFor: jest.fn(),
    changeOwnPassword: jest.fn(),
  };
  const mockSessions = {
    start: jest.fn(),
    signIn: jest.fn(),
    refresh: jest.fn(),
    logout: jest.fn(),
  };
  const mockTwoFactor = {
    isEnabled: jest.fn().mockResolvedValue(false),
    challenge: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [AuthController],
      providers: [
        {
          provide: AuthService,
          useValue: mockAuthService,
        },
        { provide: SessionService, useValue: mockSessions },
        { provide: PasswordResetService, useValue: mockPasswordReset },
        { provide: TwoFactorService, useValue: mockTwoFactor },
        { provide: RegistrationService, useValue: mockRegistration },
      ],
    }).compile();

    controller = module.get<AuthController>(AuthController);
    jest.clearAllMocks();
    mockTwoFactor.isEnabled.mockResolvedValue(false);
  });

  it("should be defined", () => {
    expect(controller).toBeDefined();
  });

  // #174 SR10: always 202 with the same body; the service decides the mail
  it("passes register to the RegistrationService and answers the same body", async () => {
    const dto = {
      username: "newuser",
      email: "new@example.com",
      password: "password123",
      firstname: "New",
      lastname: "User",
    };

    await expect(controller.register(dto as never)).resolves.toEqual(
      REGISTRATION_ACCEPTED,
    );
    expect(mockRegistration.register).toHaveBeenCalledWith(dto);
  });

  it("passes verify-email to the RegistrationService", async () => {
    await controller.verifyEmail({ token: "a.b.c" });
    expect(mockRegistration.verifyEmail).toHaveBeenCalledWith("a.b.c");
  });

  // #174 SR10: the login checks the confirmation before 2FA and tokens
  it("refuses an unconfirmed account before any token", async () => {
    mockRegistration.assertConfirmed.mockImplementationOnce(() => {
      throw new ForbiddenException();
    });

    await expect(
      controller.login(
        { user: { user_id: 4 }, headers: {} } as never,
        { identifier: "ffuchs", password: "password123" },
        { cookie: jest.fn() } as never,
      ),
    ).rejects.toThrow(ForbiddenException);
    expect(mockTwoFactor.challenge).not.toHaveBeenCalled();
    expect(mockSessions.signIn).not.toHaveBeenCalled();
  });

  // M9: LocalAuthGuard validates the credentials; the handler issues the token for req.user
  // M12 (T51): the login also starts a session and returns its refresh token
  it("issues the access token and a refresh token for the user LocalAuthGuard validated", async () => {
    const dto = { identifier: "testuser", password: "password123" };
    const user = { user_id: 1, username: "testuser" };
    mockSessions.signIn.mockResolvedValue({
      access: { token: "jwt.token", user_id: 1 },
      refreshToken: "refresh.token",
    });

    const res = { cookie: jest.fn() };
    const result = await controller.login(
      { user, headers: { "user-agent": UA } } as never,
      dto,
      res as never,
    );

    // #165: the session learns its device from the user agent; #174 SR6:
    // the access token is the session's
    expect(mockSessions.signIn).toHaveBeenCalledWith(1, UA);
    // #149 CK4: the refresh token only in the httpOnly cookie
    expect(result).toEqual({ token: "jwt.token", user_id: 1 });
    expect(res.cookie).toHaveBeenCalledWith(
      "effsync_rt",
      "refresh.token",
      expect.objectContaining({ httpOnly: true }),
    );
  });

  // decision C6 (login CSRF): another site's request starts no session
  it("refuses a login and a password change from another site", async () => {
    process.env.FRONTEND_URL = "http://localhost:5173";
    const res = { cookie: jest.fn() };
    const foreign = { headers: { origin: "https://evil.example" } };

    await expect(
      controller.login(
        { ...foreign, user: { user_id: 1 } } as never,
        { identifier: "x", password: "y" },
        res as never,
      ),
    ).rejects.toBeInstanceOf(ForbiddenException);
    await expect(
      controller.changePassword(
        { ...foreign, user: { userId: 1 } } as never,
        { current_password: "a", new_password: "b" } as never,
        res as never,
      ),
    ).rejects.toBeInstanceOf(ForbiddenException);

    expect(mockSessions.start).not.toHaveBeenCalled();
    expect(mockPasswordReset.changeOwnPassword).not.toHaveBeenCalled();
    expect(res.cookie).not.toHaveBeenCalled();
  });

  // UC-01b (M32): with 2FA on, the password alone gives no tokens
  it("answers a 2FA challenge instead of tokens when 2FA is on", async () => {
    mockTwoFactor.isEnabled.mockResolvedValue(true);
    mockTwoFactor.challenge.mockReturnValue("challenge.jwt");

    await expect(
      controller.login(
        { user: { user_id: 4 }, headers: {} } as never,
        { identifier: "ffuchs", password: "password123" },
        { cookie: jest.fn() } as never,
      ),
    ).resolves.toEqual({
      two_factor_required: true,
      challenge_token: "challenge.jwt",
    });
    expect(mockSessions.signIn).not.toHaveBeenCalled();
    expect(mockSessions.start).not.toHaveBeenCalled();
  });

  it("passes refresh and logout with the cookie to the SessionService", async () => {
    process.env.FRONTEND_URL = "http://localhost:5173";
    mockSessions.refresh.mockResolvedValue({ token: "a", refreshToken: "b" });
    const res = { cookie: jest.fn(), clearCookie: jest.fn() };
    const request = (cookie: string) => ({
      headers: { origin: "http://localhost:5173", "user-agent": UA },
      cookies: { effsync_rt: cookie },
    });

    // #149 CK4: the rotated refresh token only as the cookie
    await expect(
      controller.refresh(request("old") as never, res as never),
    ).resolves.toEqual({ token: "a" });
    await controller.logout(request("current") as never, res as never);

    expect(mockSessions.refresh).toHaveBeenCalledWith("old", UA);
    expect(mockSessions.logout).toHaveBeenCalledWith("current");
    // #149: the rotated token is set, the logout clears the cookie
    expect(res.cookie).toHaveBeenCalledWith(
      "effsync_rt",
      "b",
      expect.any(Object),
    );
    expect(res.clearCookie).toHaveBeenCalledWith(
      "effsync_rt",
      expect.any(Object),
    );
  });

  it("sollte im Google Callback ein JWT erzeugen und auf Frontend redirecten", async () => {
    process.env.FRONTEND_URL = "http://localhost:5173";
    const req = {
      user: {
        userId: 20,
        username: "oauth.user@gmail.com",
        role: "student",
      },
      headers: { "user-agent": UA },
    };
    const redirect = jest.fn();
    const res = { redirect, cookie: jest.fn() };

    mockSessions.start.mockResolvedValue("google.refresh");

    await controller.googleAuthCallback(req as never, res as never);

    expect(redirect).toHaveBeenCalledTimes(1);
    expect(mockSessions.start).toHaveBeenCalledWith(20, UA);
    // decision Q9 (M9), #149 CK4: no token, query or user object in the URL;
    // the session travels only as the httpOnly cookie
    expect(res.cookie).toHaveBeenCalledWith(
      "effsync_rt",
      "google.refresh",
      expect.objectContaining({ httpOnly: true }),
    );
    expect(redirect).toHaveBeenCalledWith(
      "http://localhost:5173/auth-callback",
    );
  });

  // #152 OS2 review: a failure reaches GoogleCallbackFilter, which sends it
  // back to the login page (google-callback.filter.spec.ts, e2e)
  it("sets no cookie and no redirect when the Google session can't start", async () => {
    const redirect = jest.fn();
    const cookie = jest.fn();
    mockSessions.start.mockRejectedValue(new Error("db down"));

    await expect(
      controller.googleAuthCallback(
        {
          user: { userId: 20, username: "u", role: "student" },
          headers: {},
        } as never,
        { redirect, cookie } as never,
      ),
    ).rejects.toThrow("db down");

    expect(cookie).not.toHaveBeenCalled();
    expect(redirect).not.toHaveBeenCalled();
  });

  it("starts no session for the Google reset-password callback", async () => {
    const redirect = jest.fn();
    // review M32: a reset token, which only sets the password
    mockPasswordReset.tokenFor.mockResolvedValue("reset.jwt");

    await controller.googleAuthCallback(
      {
        user: { userId: 20, username: "u", role: "student" },
        // #152: the mode comes from the state cookie (GoogleStateGuard)
        oauthMode: "reset",
      } as never,
      { redirect } as never,
    );

    expect(mockSessions.start).not.toHaveBeenCalled();
    expect(mockPasswordReset.tokenFor).toHaveBeenCalledWith(20);
    expect(redirect).toHaveBeenCalledWith(
      "http://localhost:5173/reset-password#token=reset.jwt",
    );
  });

  // #152 risk R1: a reset only follows the reset start, never the URL
  it("ignores ?state=reset-password when the state cookie says sign-in", async () => {
    const redirect = jest.fn();
    mockSessions.start.mockResolvedValue("google.refresh");

    await controller.googleAuthCallback(
      {
        user: { userId: 20, username: "u", role: "student" },
        query: { state: "reset-password" },
        oauthMode: "signin",
        headers: {},
      } as never,
      { redirect, cookie: jest.fn() } as never,
    );

    expect(mockPasswordReset.tokenFor).not.toHaveBeenCalled();
    expect(mockSessions.start).toHaveBeenCalledWith(20, undefined);
  });

  // review M32: Google sign-in asks for the code too when 2FA is on
  it("sends a 2FA user from the Google callback to the code step, without tokens", async () => {
    const redirect = jest.fn();
    const clearCookie = jest.fn();
    mockTwoFactor.isEnabled.mockResolvedValue(true);
    mockTwoFactor.challenge.mockReturnValue("challenge.jwt");

    await controller.googleAuthCallback(
      { user: { userId: 20, username: "u", role: "student" } } as never,
      { redirect, clearCookie } as never,
    );

    // #149 CK3 review: an earlier user's session cookie in this browser goes,
    // so it can't come back while this user is at the code step
    expect(clearCookie).toHaveBeenCalledWith("effsync_rt", expect.any(Object));

    expect(mockTwoFactor.isEnabled).toHaveBeenCalledWith(20);
    expect(mockSessions.start).not.toHaveBeenCalled();
    expect(redirect).toHaveBeenCalledWith(
      "http://localhost:5173/auth-callback#challenge=challenge.jwt",
    );
  });

  // M13 (T52)
  it("passes forgot-password and set-new-password to the PasswordResetService", async () => {
    mockPasswordReset.requestReset.mockResolvedValue(undefined);
    mockPasswordReset.changePassword.mockResolvedValue(undefined);

    await controller.forgotPassword({ email: "t@htl.at" });
    const result = await controller.setNewPassword(
      { user: { userId: 9 } },
      { password: "neues-passwort" },
    );

    expect(mockPasswordReset.requestReset).toHaveBeenCalledWith("t@htl.at");
    expect(mockPasswordReset.changePassword).toHaveBeenCalledWith(
      9,
      "neues-passwort",
    );
    expect(result).toEqual({ message: "Passwort erfolgreich geändert" });
  });
});
