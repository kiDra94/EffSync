import { Test, TestingModule } from "@nestjs/testing";
import { AuthController } from "./auth.controller";
import { AuthService } from "../application/auth.service";
import { SessionService } from "../application/session.service";
import { PasswordResetService } from "../application/password-reset.service";
import { TwoFactorService } from "../application/two-factor.service";

describe("AuthController", () => {
  let controller: AuthController;

  const mockAuthService = {
    register: jest.fn(),
    login: jest.fn(),
    issueToken: jest.fn(),
    generateJwtFromGoogleUser: jest.fn(),
  };
  const mockPasswordReset = {
    requestReset: jest.fn(),
    changePassword: jest.fn(),
    tokenFor: jest.fn(),
  };
  const mockSessions = {
    start: jest.fn(),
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
      ],
    }).compile();

    controller = module.get<AuthController>(AuthController);
    jest.clearAllMocks();
    mockTwoFactor.isEnabled.mockResolvedValue(false);
  });

  it("should be defined", () => {
    expect(controller).toBeDefined();
  });

  it("sollte register an AuthService weiterleiten", async () => {
    const dto = {
      username: "newuser",
      email: "new@example.com",
      password: "password123",
      firstname: "New",
      lastname: "User",
    };
    const expected = { user_id: 1, ...dto };
    mockAuthService.register.mockResolvedValue(expected);

    const result = await controller.register(dto as never);

    expect(mockAuthService.register).toHaveBeenCalledWith(dto);
    expect(result).toEqual(expected);
  });

  // M9: LocalAuthGuard validates the credentials; the handler issues the token for req.user
  // M12 (T51): the login also starts a session and returns its refresh token
  it("issues the access token and a refresh token for the user LocalAuthGuard validated", async () => {
    const dto = { identifier: "testuser", password: "password123" };
    const user = { user_id: 1, username: "testuser" };
    mockAuthService.issueToken.mockReturnValue({
      token: "jwt.token",
      user_id: 1,
    });
    mockSessions.start.mockResolvedValue("refresh.token");

    const res = { cookie: jest.fn() };
    const result = await controller.login({ user } as never, dto, res as never);

    expect(mockAuthService.issueToken).toHaveBeenCalledWith(user);
    expect(mockSessions.start).toHaveBeenCalledWith(1);
    expect(result).toEqual({
      token: "jwt.token",
      user_id: 1,
      refreshToken: "refresh.token",
    });
    // #149: the same refresh token goes into the httpOnly cookie
    expect(res.cookie).toHaveBeenCalledWith(
      "effsync_rt",
      "refresh.token",
      expect.objectContaining({ httpOnly: true }),
    );
  });

  // UC-01b (M32): with 2FA on, the password alone gives no tokens
  it("answers a 2FA challenge instead of tokens when 2FA is on", async () => {
    mockTwoFactor.isEnabled.mockResolvedValue(true);
    mockTwoFactor.challenge.mockReturnValue("challenge.jwt");

    await expect(
      controller.login(
        { user: { user_id: 4 } } as never,
        { identifier: "ffuchs", password: "password123" },
        { cookie: jest.fn() } as never,
      ),
    ).resolves.toEqual({
      two_factor_required: true,
      challenge_token: "challenge.jwt",
    });
    expect(mockAuthService.issueToken).not.toHaveBeenCalled();
    expect(mockSessions.start).not.toHaveBeenCalled();
  });

  it("passes refresh and logout to the SessionService", async () => {
    mockSessions.refresh.mockResolvedValue({ token: "a", refreshToken: "b" });
    const res = { cookie: jest.fn(), clearCookie: jest.fn() };
    const req = { headers: {}, cookies: {} };

    await expect(
      controller.refresh(req as never, { refreshToken: "old" }, res as never),
    ).resolves.toEqual({ token: "a", refreshToken: "b" });
    await controller.logout(
      req as never,
      { refreshToken: "current" },
      res as never,
    );

    expect(mockSessions.refresh).toHaveBeenCalledWith("old");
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
    };
    const redirect = jest.fn();
    const res = { redirect, cookie: jest.fn() };

    mockAuthService.generateJwtFromGoogleUser.mockReturnValue(
      "google.jwt.token",
    );
    mockSessions.start.mockResolvedValue("google.refresh");

    await controller.googleAuthCallback(req as never, res as never);

    expect(mockAuthService.generateJwtFromGoogleUser).toHaveBeenCalledWith(
      req.user,
    );
    expect(redirect).toHaveBeenCalledTimes(1);
    expect(mockSessions.start).toHaveBeenCalledWith(20);
    // decision Q9 (M9): tokens in the fragment, no query parameters, no user object;
    // M12: the refresh token travels the same way
    const redirectUrl = (redirect.mock.calls as unknown[][])[0][0] as string;
    expect(redirectUrl).toBe(
      "http://localhost:5173/auth-callback#token=google.jwt.token&refreshToken=google.refresh",
    );
  });

  it("starts no session for the Google reset-password callback", async () => {
    const redirect = jest.fn();
    // review M32: a reset token, which only sets the password
    mockPasswordReset.tokenFor.mockResolvedValue("reset.jwt");

    await controller.googleAuthCallback(
      {
        user: { userId: 20, username: "u", role: "student" },
        query: { state: "reset-password" },
      } as never,
      { redirect } as never,
    );

    expect(mockSessions.start).not.toHaveBeenCalled();
    expect(mockPasswordReset.tokenFor).toHaveBeenCalledWith(20);
    expect(mockAuthService.generateJwtFromGoogleUser).not.toHaveBeenCalled();
    expect(redirect).toHaveBeenCalledWith(
      "http://localhost:5173/reset-password#token=reset.jwt",
    );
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
    expect(mockAuthService.generateJwtFromGoogleUser).not.toHaveBeenCalled();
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
