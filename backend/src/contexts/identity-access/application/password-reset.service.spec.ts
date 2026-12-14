import { BadRequestException, UnauthorizedException } from "@nestjs/common";
import * as bcrypt from "bcrypt";
import { PasswordResetService } from "./password-reset.service";
import { UserRepository } from "./ports/user.repository";
import { ResetTokens } from "./ports/reset-tokens";
import { PasswordResetMailer } from "./ports/password-reset-mailer";
import { RefreshTokenRepository } from "./ports/refresh-token.repository";
import { AuthService } from "./auth.service";
import { UnitOfWork } from "../../../shared/application/unit-of-work";
import type { Transaction } from "../../../shared/domain/transaction";

// T52, decision Q8a (M13): reset by e-mail with a token whose key contains the
// current password hash; a password change ends all sessions (found in M12)
describe("PasswordResetService", () => {
  const user = {
    user_id: 9,
    email: "tobias@student.htl.at",
    password_hash: "$2b$12$current",
  };

  let users: {
    findByEmailWithRoles: jest.Mock;
    findById: jest.Mock;
    confirmEmail: jest.Mock;
  };
  let tokens: Record<keyof ResetTokens, jest.Mock>;
  let mailer: { sendResetLink: jest.Mock };
  let refreshTokens: { revokeAllForUser: jest.Mock };
  let auth: { setNewPassword: jest.Mock };
  let unitOfWork: { run: jest.Mock };
  let realtime: { disconnectUser: jest.Mock; disconnectSession: jest.Mock };
  let service: PasswordResetService;

  beforeEach(() => {
    users = {
      findByEmailWithRoles: jest.fn(),
      findById: jest.fn(),
      confirmEmail: jest.fn().mockResolvedValue(undefined),
    };
    tokens = {
      sign: jest.fn().mockReturnValue("reset.jwt"),
      subjectOf: jest.fn(),
      verify: jest.fn(),
    };
    mailer = { sendResetLink: jest.fn().mockResolvedValue(undefined) };
    realtime = { disconnectUser: jest.fn(), disconnectSession: jest.fn() };
    refreshTokens = { revokeAllForUser: jest.fn().mockResolvedValue(2) };
    auth = { setNewPassword: jest.fn().mockResolvedValue(undefined) };
    unitOfWork = {
      run: jest.fn((work: (tx: Transaction) => Promise<unknown>) =>
        work({} as Transaction),
      ),
    };
    service = new PasswordResetService(
      users as unknown as UserRepository,
      tokens as unknown as ResetTokens,
      mailer as unknown as PasswordResetMailer,
      refreshTokens as unknown as RefreshTokenRepository,
      auth as unknown as AuthService,
      unitOfWork as unknown as UnitOfWork,
      realtime as never,
    );
  });

  // review M32: the Google reset path gets a reset token, no access token,
  // so it can only set the password (and skips no 2FA)
  describe("tokenFor", () => {
    it("signs a reset token with the user's current password hash", async () => {
      users.findById.mockResolvedValue(user);

      await expect(service.tokenFor(9)).resolves.toBe("reset.jwt");
      expect(tokens.sign).toHaveBeenCalledWith(9, "$2b$12$current");
    });

    it("signs one for a Google-only account without a hash, and none for a missing user", async () => {
      users.findById.mockResolvedValueOnce({ ...user, password_hash: null });
      await service.tokenFor(9);
      expect(tokens.sign).toHaveBeenCalledWith(9, "");

      users.findById.mockResolvedValueOnce(null);
      await expect(service.tokenFor(9)).rejects.toThrow(UnauthorizedException);
    });
  });

  describe("requestReset", () => {
    it("mails a token signed with the user's current password hash", async () => {
      users.findByEmailWithRoles.mockResolvedValue(user);

      await service.requestReset("Tobias@Student.HTL.at");
      await new Promise(setImmediate);

      expect(users.findByEmailWithRoles).toHaveBeenCalledWith(
        "Tobias@Student.HTL.at",
      );
      expect(tokens.sign).toHaveBeenCalledWith(9, "$2b$12$current");
      expect(mailer.sendResetLink).toHaveBeenCalledWith(
        { user_id: 9, email: "tobias@student.htl.at" },
        "reset.jwt",
      );
    });

    it("never mails a reset link for the ghost user (M14)", async () => {
      users.findByEmailWithRoles.mockResolvedValue({ ...user, user_id: 0 });

      await service.requestReset("ghost@effsync.invalid");
      await new Promise(setImmediate);

      expect(mailer.sendResetLink).not.toHaveBeenCalled();
    });

    it("does nothing for an unknown address and never reveals it", async () => {
      users.findByEmailWithRoles.mockResolvedValue(null);

      await expect(service.requestReset("x@y.at")).resolves.toBeUndefined();
      expect(mailer.sendResetLink).not.toHaveBeenCalled();
    });

    it("doesn't wait for the mail, and a failing mail doesn't fail the request", async () => {
      users.findByEmailWithRoles.mockResolvedValue(user);
      mailer.sendResetLink.mockRejectedValue(new Error("SMTP down"));

      await expect(service.requestReset(user.email)).resolves.toBeUndefined();
      await new Promise(setImmediate);
    });
  });

  describe("userIdForResetToken", () => {
    it("returns null for a token that is no reset token (an access token)", async () => {
      tokens.subjectOf.mockReturnValue(null);

      await expect(service.userIdForResetToken("access.jwt")).resolves.toBe(
        null,
      );
    });

    it("returns the user of a valid reset token", async () => {
      tokens.subjectOf.mockReturnValue(9);
      users.findById.mockResolvedValue(user);
      tokens.verify.mockReturnValue(true);

      await expect(service.userIdForResetToken("reset.jwt")).resolves.toBe(9);
      expect(tokens.verify).toHaveBeenCalledWith("reset.jwt", "$2b$12$current");
    });

    it("rejects a used, expired or forged reset token, or one of a deleted user, with 401", async () => {
      tokens.subjectOf.mockReturnValue(9);
      users.findById.mockResolvedValue(user);
      tokens.verify.mockReturnValue(false);
      await expect(service.userIdForResetToken("old.jwt")).rejects.toThrow(
        UnauthorizedException,
      );

      users.findById.mockResolvedValue(null);
      await expect(service.userIdForResetToken("old.jwt")).rejects.toThrow(
        UnauthorizedException,
      );
    });
  });

  // review M13 (3): both writes in one unit of work, so a failed revoke
  // doesn't leave a changed password with live sessions
  // T47 (M27): the password change in the profile needs the current password
  describe("changeOwnPassword", () => {
    it("checks the current password, then changes it and ends all sessions", async () => {
      users.findById.mockResolvedValue({
        ...user,
        password_hash: await bcrypt.hash("altes-passwort", 4),
      });

      await service.changeOwnPassword(9, "altes-passwort", "neues-passwort");

      expect(auth.setNewPassword).toHaveBeenCalledWith(9, "neues-passwort");
      expect(refreshTokens.revokeAllForUser).toHaveBeenCalledWith(9);
    });

    it("refuses a wrong current password with 400 and changes nothing", async () => {
      users.findById.mockResolvedValue({
        ...user,
        password_hash: await bcrypt.hash("altes-passwort", 4),
      });

      await expect(
        service.changeOwnPassword(9, "falsch", "neues-passwort"),
      ).rejects.toThrow(
        new BadRequestException("Das aktuelle Passwort ist falsch"),
      );
      expect(auth.setNewPassword).not.toHaveBeenCalled();
    });

    it("refuses an account without a password (Google only) and a missing one", async () => {
      users.findById.mockResolvedValueOnce({ ...user, password_hash: null });
      await expect(
        service.changeOwnPassword(9, "x", "neues-passwort"),
      ).rejects.toThrow(BadRequestException);

      users.findById.mockResolvedValueOnce(null);
      await expect(
        service.changeOwnPassword(9, "x", "neues-passwort"),
      ).rejects.toThrow(UnauthorizedException);
    });
  });

  it("changes the password and ends all of the user's sessions in one unit of work", async () => {
    unitOfWork.run.mockImplementation(
      async (work: (tx: Transaction) => Promise<unknown>) => {
        expect(auth.setNewPassword).not.toHaveBeenCalled();
        await work({} as Transaction);
        expect(refreshTokens.revokeAllForUser).toHaveBeenCalledWith(9);
        // #174 SR10: the reset proves the address
        expect(users.confirmEmail).toHaveBeenCalledWith(9);
      },
    );

    await service.changePassword(9, "neues-passwort");

    expect(unitOfWork.run).toHaveBeenCalledTimes(1);
    expect(auth.setNewPassword).toHaveBeenCalledWith(9, "neues-passwort");
    // #174 SR6: the live sockets end after the commit
    expect(realtime.disconnectUser).toHaveBeenCalledWith(9);
    expect(realtime.disconnectUser.mock.invocationCallOrder[0]).toBeGreaterThan(
      refreshTokens.revokeAllForUser.mock.invocationCallOrder[0],
    );
  });

  it("keeps the sockets when the password change fails", async () => {
    refreshTokens.revokeAllForUser.mockRejectedValue(new Error("db down"));

    await expect(service.changePassword(9, "neues-passwort")).rejects.toThrow(
      "db down",
    );
    expect(realtime.disconnectUser).not.toHaveBeenCalled();
  });
});
