import {
  ConflictException,
  ForbiddenException,
  UnauthorizedException,
} from "@nestjs/common";
import { AuthService } from "./auth.service";
import { RegistrationService } from "./registration.service";
import { EmailVerificationTokens } from "./ports/email-verification-tokens";
import { RegistrationMailer } from "./ports/registration-mailer";
import { UserRepository } from "./ports/user.repository";

// #174 SR10 (L3, decision S8): registration answers the same for a free and
// a taken e-mail; the account signs in once the mailed link confirms it
describe("RegistrationService", () => {
  const input = {
    username: "nneuling",
    email: "nina@htl.at",
    password: "Neuling123",
    firstname: "Nina",
    lastname: "Neuling",
  };
  let users: Record<string, jest.Mock>;
  let auth: { assignDefaultRole: jest.Mock };
  let tokens: Record<string, jest.Mock>;
  let mailer: Record<string, jest.Mock>;
  let service: RegistrationService;

  beforeEach(() => {
    users = {
      findByUsername: jest.fn().mockResolvedValue(null),
      findByEmailWithRoles: jest.fn().mockResolvedValue(null),
      findById: jest.fn(),
      create: jest.fn().mockResolvedValue({ user_id: 30, email: input.email }),
      confirmEmail: jest.fn().mockResolvedValue(undefined),
    };
    auth = { assignDefaultRole: jest.fn().mockResolvedValue(undefined) };
    tokens = {
      sign: jest.fn(() => "the-token"),
      subjectOf: jest.fn(() => 30),
      verify: jest.fn(() => true),
    };
    mailer = {
      sendConfirmationLink: jest.fn().mockResolvedValue(undefined),
      sendAccountExists: jest.fn().mockResolvedValue(undefined),
    };
    service = new RegistrationService(
      users as unknown as UserRepository,
      auth as unknown as AuthService,
      tokens as unknown as EmailVerificationTokens,
      mailer as unknown as RegistrationMailer,
    );
  });

  describe("register", () => {
    // THESIS: T50 (flipped in M9) – bcrypt cost factor 12
    it("creates an unconfirmed Student account with a cost-12 hash and mails the link", async () => {
      await service.register(input);

      const [data] = users.create.mock.calls[0] as [Record<string, unknown>];
      expect(data).toMatchObject({
        username: "nneuling",
        email: "nina@htl.at",
        email_verified_at: null,
      });
      expect(data).not.toHaveProperty("password");
      expect(Number(String(data.password_hash).split("$")[2])).toBe(12);
      expect(auth.assignDefaultRole).toHaveBeenCalledWith(30);
      expect(tokens.sign).toHaveBeenCalledWith(30, "nina@htl.at");
      expect(mailer.sendConfirmationLink).toHaveBeenCalledWith(
        { user_id: 30, email: "nina@htl.at" },
        "the-token",
      );
    });

    it("creates nothing for a taken e-mail and tells its owner instead", async () => {
      const owner = { user_id: 6, email: "nina@htl.at", user_roles: [] };
      users.findByEmailWithRoles.mockResolvedValue(owner);

      await expect(service.register(input)).resolves.toBeUndefined();

      expect(users.create).not.toHaveBeenCalled();
      expect(mailer.sendConfirmationLink).not.toHaveBeenCalled();
      expect(mailer.sendAccountExists).toHaveBeenCalledWith(owner);
    });

    it("mails nothing for the ghost user's address", async () => {
      users.findByEmailWithRoles.mockResolvedValue({ user_id: 0, email: "x" });

      await service.register(input);

      expect(mailer.sendAccountExists).not.toHaveBeenCalled();
      expect(users.create).not.toHaveBeenCalled();
    });

    it("refuses a taken username with 409", async () => {
      users.findByUsername.mockResolvedValue({ user_id: 6 });

      await expect(service.register(input)).rejects.toThrow(ConflictException);
      expect(users.create).not.toHaveBeenCalled();
      expect(mailer.sendAccountExists).not.toHaveBeenCalled();
    });

    it("doesn't fail when the mail does", async () => {
      mailer.sendConfirmationLink.mockRejectedValue(new Error("SMTP down"));

      await expect(service.register(input)).resolves.toBeUndefined();
    });
  });

  describe("verifyEmail", () => {
    it("confirms the account of a valid token, once", async () => {
      users.findById.mockResolvedValue({
        user_id: 30,
        email: "nina@htl.at",
        email_verified_at: null,
      });

      await service.verifyEmail("the-token");
      expect(tokens.verify).toHaveBeenCalledWith("the-token", "nina@htl.at");
      expect(users.confirmEmail).toHaveBeenCalledWith(30);

      users.findById.mockResolvedValue({
        user_id: 30,
        email: "nina@htl.at",
        email_verified_at: new Date(),
      });
      await service.verifyEmail("the-token");
      expect(users.confirmEmail).toHaveBeenCalledTimes(1);
    });

    it("refuses another kind of token, a missing user and a wrong signature", async () => {
      tokens.subjectOf.mockReturnValueOnce(null);
      await expect(service.verifyEmail("x")).rejects.toThrow(
        UnauthorizedException,
      );

      users.findById.mockResolvedValueOnce(null);
      await expect(service.verifyEmail("x")).rejects.toThrow(
        UnauthorizedException,
      );

      users.findById.mockResolvedValue({ user_id: 30, email: "nina@htl.at" });
      tokens.verify.mockReturnValueOnce(false);
      await expect(service.verifyEmail("x")).rejects.toThrow(
        UnauthorizedException,
      );
      expect(users.confirmEmail).not.toHaveBeenCalled();
    });
  });

  describe("assertConfirmed", () => {
    it("lets a confirmed account through", () => {
      service.assertConfirmed({
        user_id: 30,
        email: "nina@htl.at",
        email_verified_at: new Date(),
      });
      expect(mailer.sendConfirmationLink).not.toHaveBeenCalled();
    });

    it("refuses an unconfirmed one with its own code and mails the link again", () => {
      let refused: unknown;
      try {
        service.assertConfirmed({
          user_id: 30,
          email: "nina@htl.at",
          email_verified_at: null,
        });
      } catch (error) {
        refused = error;
      }
      expect(refused).toBeInstanceOf(ForbiddenException);
      expect((refused as ForbiddenException).getResponse()).toMatchObject({
        error: "EMAIL_NOT_VERIFIED",
      });
      expect(mailer.sendConfirmationLink).toHaveBeenCalledWith(
        { user_id: 30, email: "nina@htl.at", email_verified_at: null },
        "the-token",
      );
    });
  });
});
