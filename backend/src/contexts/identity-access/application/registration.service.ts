import {
  ConflictException,
  ForbiddenException,
  Injectable,
  Logger,
  UnauthorizedException,
} from "@nestjs/common";
import * as bcrypt from "bcrypt";
import { AuthService } from "./auth.service";
import { BCRYPT_COST } from "./password-hashing";
import { CreateUserInput } from "./user-inputs";
import { EmailVerificationTokens } from "./ports/email-verification-tokens";
import { RegistrationMailer } from "./ports/registration-mailer";
import { UserRepository } from "./ports/user.repository";
import { GHOST_USER_ID } from "../domain/ghost-user";

/** The answer to every registration that isn't refused (#174 SR10). */
export const REGISTRATION_ACCEPTED = {
  message:
    "Fast geschafft: Wir haben dir eine E-Mail geschickt. Bestätige darin deine Adresse, dann kannst du dich anmelden.",
};

/** What the login answers for an unconfirmed account (403). */
const EMAIL_NOT_VERIFIED = "EMAIL_NOT_VERIFIED";

/**
 * Registration with e-mail confirmation (#174 SR10, L3, decision S8). The
 * answer is the same whether the address is free or not, so registration
 * doesn't reveal accounts any more than login and forgot-password do:
 * - a free address: the account is created unconfirmed and gets the link;
 * - a taken address: its owner gets a notice, and nothing is created.
 * A taken username stays a 409: usernames are visible in the app anyway.
 */
@Injectable()
export class RegistrationService {
  private readonly logger = new Logger(RegistrationService.name);

  constructor(
    private readonly users: UserRepository,
    private readonly auth: AuthService,
    private readonly tokens: EmailVerificationTokens,
    private readonly mailer: RegistrationMailer,
  ) {}

  async register(input: CreateUserInput): Promise<void> {
    if (await this.users.findByUsername(input.username)) {
      throw new ConflictException("Benutzername ist bereits vergeben");
    }
    // hashed in both cases, so the time doesn't tell them apart either
    const passwordHash = await bcrypt.hash(input.password, BCRYPT_COST);
    const owner = await this.users.findByEmailWithRoles(input.email);
    if (owner) {
      if (owner.user_id !== GHOST_USER_ID) {
        this.inBackground(this.mailer.sendAccountExists(owner), owner.user_id);
      }
      return;
    }

    const { password: _password, ...profile } = input;
    const user = await this.users.create({
      ...profile,
      password_hash: passwordHash,
      email_verified_at: null,
    });
    await this.auth.assignDefaultRole(user.user_id);
    this.sendConfirmation(user);
  }

  /** Confirms the address of the token's account; a used link stays valid. */
  async verifyEmail(token: string): Promise<void> {
    const userId = this.tokens.subjectOf(token);
    const user = userId === null ? null : await this.users.findById(userId);
    if (!user || !this.tokens.verify(token, user.email)) {
      throw new UnauthorizedException("Ungültiger oder abgelaufener Link");
    }
    if (!user.email_verified_at) await this.users.confirmEmail(user.user_id);
  }

  /**
   * The login's check after the password: an unconfirmed account gets the
   * link again (at most one every 5 minutes, EmailService) and a 403 with
   * its own code, which the login page explains.
   */
  assertConfirmed(user: {
    user_id: number;
    email: string;
    email_verified_at: Date | null;
  }) {
    if (user.email_verified_at) return;
    this.sendConfirmation(user);
    throw new ForbiddenException({
      statusCode: 403,
      error: EMAIL_NOT_VERIFIED,
      message:
        "Bitte bestätige zuerst deine E-Mail-Adresse. Wir haben dir den Link noch einmal geschickt.",
    });
  }

  private sendConfirmation(user: { user_id: number; email: string }) {
    const token = this.tokens.sign(user.user_id, user.email);
    this.inBackground(
      this.mailer.sendConfirmationLink(user, token),
      user.user_id,
    );
  }

  // not awaited (like the reset mail): neither the answer nor its timing
  // depends on the mail
  private inBackground(mail: Promise<void>, userId: number) {
    mail.catch((error: unknown) =>
      this.logger.error(
        `Registrierungs-Mail an Nutzer ${userId} fehlgeschlagen`,
        error,
      ),
    );
  }
}
