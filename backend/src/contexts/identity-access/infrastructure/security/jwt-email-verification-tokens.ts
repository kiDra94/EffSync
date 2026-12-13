import { Injectable } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { JwtService } from "@nestjs/jwt";
import { EmailVerificationTokens } from "../../application/ports/email-verification-tokens";
import { jwtSecret } from "../jwt.config";

const EMAIL_VERIFICATION_TTL = "24h";
const PURPOSE = "verify-email";

interface VerificationClaims {
  sub?: unknown;
  purpose?: unknown;
}

/**
 * Confirmation tokens as JWTs (#174 SR10): purpose "verify-email", 24 hours,
 * signed with JWT_SECRET plus the address. The ":verify-email:" part keeps
 * the key apart from access and reset tokens, so neither is accepted for
 * the other.
 */
@Injectable()
export class JwtEmailVerificationTokens extends EmailVerificationTokens {
  constructor(
    private readonly jwt: JwtService,
    private readonly config: ConfigService,
  ) {
    super();
  }

  sign(userId: number, email: string): string {
    return this.jwt.sign(
      { sub: userId, purpose: PURPOSE },
      { secret: this.keyFor(email), expiresIn: EMAIL_VERIFICATION_TTL },
    );
  }

  subjectOf(token: string): number | null {
    const claims = this.jwt.decode<VerificationClaims | null>(token);
    return claims?.purpose === PURPOSE && typeof claims.sub === "number"
      ? claims.sub
      : null;
  }

  verify(token: string, email: string): boolean {
    try {
      const claims = this.jwt.verify<VerificationClaims>(token, {
        secret: this.keyFor(email),
      });
      return claims.purpose === PURPOSE;
    } catch {
      return false;
    }
  }

  private keyFor(email: string): string {
    return `${jwtSecret(this.config)}:verify-email:${email.toLowerCase()}`;
  }
}
