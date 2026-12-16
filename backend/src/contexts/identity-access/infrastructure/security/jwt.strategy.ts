import { Injectable, UnauthorizedException } from "@nestjs/common";
import { PassportStrategy } from "@nestjs/passport";
import { ExtractJwt, Strategy } from "passport-jwt";
import { UserRepository } from "../../application/ports/user.repository";
import type { JwtPayload } from "../../application/auth.service";
import type { AuthenticatedUser } from "../../application/authenticated-user";
import { ConfigService } from "@nestjs/config";
import { jwtSecret } from "../jwt.config";

/**
 * Checks the bearer token on every request and loads the user's role and
 * permissions from the database, so a change takes effect at once.
 */
@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(
    private readonly users: UserRepository,
    config: ConfigService,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      // no fallback secret (M9): the app doesn't start without JWT_SECRET
      secretOrKey: jwtSecret(config),
    });
  }

  async validate(payload: JwtPayload): Promise<AuthenticatedUser> {
    // one query on every request (M37)
    const user = await this.users.findSessionUser(payload.sub);

    if (!user) {
      throw new UnauthorizedException();
    }

    // the user's first role, from the database on every request (#174 SR9,
    // L2): the token's role claim would outlast a demotion by up to 15 min
    const primaryRole = user.role?.toLowerCase() ?? "user";

    return {
      id: payload.sub,
      userId: payload.sub,
      username: payload.username,
      email: user.email,
      firstname: user.firstname,
      lastname: user.lastname,
      role: primaryRole,
    };
  }
}
