import { ConflictException, UnauthorizedException } from "@nestjs/common";
import { LoginAttempts } from "./login-attempts";
import { JwtService } from "@nestjs/jwt";
import { AuthService } from "./auth.service";
import { UserRepository } from "./ports/user.repository";

// M13 step 5 (found in M11): Google sign-in looks the account up by google_id,
// then by e-mail, and creates users with the same default role as register
describe("AuthService.signInWithGoogle", () => {
  const withRoles = (user_id: number, role = "Teacher") => ({
    user_id,
    username: "anna",
    email: "anna@htl.at",
    google_id: "g-1",
    user_roles: [{ roles: { name: role } }],
  });
  const profile = {
    googleId: "g-1",
    email: "anna@htl.at",
    emailVerified: true,
    firstname: "Anna",
    lastname: "Lehrerin",
  };

  let users: Record<string, jest.Mock>;
  let refreshTokens: { revokeAllForUser: jest.Mock };
  let twoFactor: { delete: jest.Mock };
  let unitOfWork: { run: jest.Mock };
  let realtime: { disconnectUser: jest.Mock };
  let service: AuthService;

  beforeEach(() => {
    users = {
      findByGoogleIdWithRoles: jest.fn().mockResolvedValue(null),
      findByEmailWithRoles: jest.fn().mockResolvedValue(null),
      findByIdWithRoles: jest.fn(),
      findByEmail: jest.fn().mockResolvedValue(null),
      findByUsername: jest.fn().mockResolvedValue(null),
      linkGoogleAccount: jest.fn().mockResolvedValue(undefined),
      create: jest.fn().mockResolvedValue({ user_id: 30 }),
      findRoleByName: jest.fn().mockResolvedValue({ role_id: 2 }),
      assignRole: jest.fn().mockResolvedValue(undefined),
    };
    refreshTokens = { revokeAllForUser: jest.fn().mockResolvedValue(1) };
    twoFactor = { delete: jest.fn().mockResolvedValue(true) };
    unitOfWork = { run: jest.fn((work: () => Promise<unknown>) => work()) };
    realtime = { disconnectUser: jest.fn() };
    service = new AuthService(
      users as unknown as UserRepository,
      {} as JwtService,
      refreshTokens as never,
      twoFactor as never,
      unitOfWork as never,
      realtime as never,
      new LoginAttempts(),
    );
  });

  it("signs in the account that is linked to the Google id", async () => {
    users.findByGoogleIdWithRoles.mockResolvedValue(withRoles(4));

    await expect(service.signInWithGoogle(profile)).resolves.toEqual({
      userId: 4,
      username: "anna",
      role: "teacher",
    });
    expect(users.create).not.toHaveBeenCalled();
  });

  it("links a local account with the same verified e-mail instead of creating a second one", async () => {
    users.findByEmailWithRoles.mockResolvedValue({
      ...withRoles(2),
      google_id: null,
    });

    const result = await service.signInWithGoogle(profile);

    expect(users.findByEmailWithRoles).toHaveBeenCalledWith("anna@htl.at");
    expect(users.linkGoogleAccount).toHaveBeenCalledWith(2, "g-1");
    expect(users.create).not.toHaveBeenCalled();
    expect(result.userId).toBe(2);
  });

  // #174 SR7 (Vuln 7): whoever registered with the address loses the account
  it("ends the registrant's password, sessions, sockets and 2FA in one unit of work", async () => {
    users.findByEmailWithRoles.mockResolvedValue({
      ...withRoles(2),
      google_id: null,
    });
    unitOfWork.run.mockImplementation(async (work: () => Promise<unknown>) => {
      const result = await work();
      expect(realtime.disconnectUser).not.toHaveBeenCalled();
      return result;
    });

    await service.signInWithGoogle(profile);

    expect(unitOfWork.run).toHaveBeenCalledTimes(1);
    expect(refreshTokens.revokeAllForUser).toHaveBeenCalledWith(2);
    expect(twoFactor.delete).toHaveBeenCalledWith(2);
    expect(realtime.disconnectUser).toHaveBeenCalledWith(2);
  });

  it("leaves an account that is linked already, and a new one, as they are", async () => {
    users.findByGoogleIdWithRoles.mockResolvedValueOnce(withRoles(4));
    await service.signInWithGoogle(profile);
    users.findByIdWithRoles.mockResolvedValue(withRoles(30, "Student"));
    await service.signInWithGoogle({ ...profile, email: "neu@htl.at" });

    expect(users.linkGoogleAccount).not.toHaveBeenCalled();
    expect(refreshTokens.revokeAllForUser).not.toHaveBeenCalled();
    expect(twoFactor.delete).not.toHaveBeenCalled();
    expect(realtime.disconnectUser).not.toHaveBeenCalled();
  });

  it("doesn't link by an unverified e-mail address", async () => {
    users.findByIdWithRoles.mockResolvedValue(withRoles(30, "Student"));

    await service.signInWithGoogle({ ...profile, emailVerified: false });

    expect(users.findByEmailWithRoles).not.toHaveBeenCalled();
    expect(users.create).toHaveBeenCalledTimes(1);
  });

  it("creates a new user with the Student role, like register", async () => {
    users.findByIdWithRoles.mockResolvedValue(withRoles(30, "Student"));

    const result = await service.signInWithGoogle(profile);

    expect(users.create).toHaveBeenCalledWith({
      username: "anna@htl.at",
      email: "anna@htl.at",
      firstname: "Anna",
      lastname: "Lehrerin",
      password_hash: null,
      google_id: "g-1",
    });
    expect(users.findRoleByName).toHaveBeenCalledWith("Student");
    expect(users.assignRole).toHaveBeenCalledWith(30, 2);
    expect(result).toEqual({ userId: 30, username: "anna", role: "student" });
  });

  it("falls back to placeholders when Google sends no e-mail or name", async () => {
    users.findByIdWithRoles.mockResolvedValue(withRoles(30, "Student"));

    await service.signInWithGoogle({ googleId: "g-2", emailVerified: false });

    expect(users.create).toHaveBeenCalledWith(
      expect.objectContaining({
        username: "g-2@google.oauth",
        email: "g-2@google.oauth",
        firstname: "Google",
        lastname: "User",
      }),
    );
  });

  // review M13 (2): a collision ends in 409 instead of a unique-constraint 500
  it("answers 409 when an unverified Google e-mail belongs to another account", async () => {
    users.findByEmail = jest.fn().mockResolvedValue({ user_id: 2 });
    users.findByUsername = jest.fn().mockResolvedValue(null);

    await expect(
      service.signInWithGoogle({ ...profile, emailVerified: false }),
    ).rejects.toThrow(ConflictException);
    expect(users.create).not.toHaveBeenCalled();
  });

  it("answers 409 when the e-mail is another account's username", async () => {
    users.findByEmail = jest.fn().mockResolvedValue(null);
    users.findByUsername = jest.fn().mockResolvedValue({ user_id: 5 });

    await expect(service.signInWithGoogle(profile)).rejects.toThrow(
      ConflictException,
    );
    expect(users.create).not.toHaveBeenCalled();
  });

  // review M13 (4): never move an account from one Google id to another
  it("doesn't relink an account that is linked to a different Google id", async () => {
    users.findByEmailWithRoles.mockResolvedValue(withRoles(2));

    await expect(
      service.signInWithGoogle({ ...profile, googleId: "g-other" }),
    ).rejects.toThrow(ConflictException);
    expect(users.linkGoogleAccount).not.toHaveBeenCalled();
  });

  // review M14 (2): nobody signs in as the ghost user
  it("never links a Google account to the ghost user", async () => {
    users.findByEmailWithRoles.mockResolvedValue({
      ...withRoles(0),
      google_id: null,
    });

    await expect(service.signInWithGoogle(profile)).rejects.toThrow(
      ConflictException,
    );
    expect(users.linkGoogleAccount).not.toHaveBeenCalled();
  });

  it("answers 401 when the new account can't be read back", async () => {
    users.findByIdWithRoles.mockResolvedValue(null);

    await expect(service.signInWithGoogle(profile)).rejects.toThrow(
      UnauthorizedException,
    );
  });

  it("calls an account without a role a student", async () => {
    users.findByGoogleIdWithRoles.mockResolvedValue({
      ...withRoles(4),
      user_roles: [],
    });

    const result = await service.signInWithGoogle(profile);

    expect(result.role).toBe("student");
  });
});
