import {
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from "@nestjs/common";
import { createHash, randomBytes, randomUUID } from "node:crypto";
import { RealtimeSessions } from "../../../shared/application/realtime";
import { UnitOfWork } from "../../../shared/application/unit-of-work";
import { AuthService } from "./auth.service";
import { deviceOf } from "./device";
import {
  NewRefreshToken,
  RefreshTokenRepository,
} from "./ports/refresh-token.repository";

/** Refresh tokens live 7 days (T51, NFA-06); access tokens 15 minutes (jwt.config.ts). */
export const REFRESH_TOKEN_TTL_MS = 7 * 24 * 60 * 60 * 1000;

const hash = (token: string) =>
  createHash("sha256").update(token).digest("hex");

/** #165: a session as the profile shows it; the token's hash stays inside. */
export interface SessionView {
  id: string;
  device: string | null;
  created_at: Date;
  last_used_at: Date;
  /** the session of the cookie this request came with ("dieses Gerät") */
  current: boolean;
}

/**
 * Login sessions (T51, T123, decision Q8b). The refresh token is a random
 * value; only its SHA-256 hash is stored. Each refresh rotates it, and logout
 * revokes only the current session. #165: one sign-in keeps its session id,
 * start and expiry through every rotation, with its device as "Browser · System".
 */
@Injectable()
export class SessionService {
  constructor(
    private readonly refreshTokens: RefreshTokenRepository,
    private readonly auth: AuthService,
    private readonly unitOfWork: UnitOfWork,
    private readonly realtime: RealtimeSessions,
  ) {}

  /** Opens a session for the user and returns its refresh token. */
  start(userId: number, userAgent?: unknown): Promise<string> {
    return this.open(userId, randomUUID(), userAgent);
  }

  /**
   * Signs the user in: the session's access token, then the session with
   * its refresh token. The access token carries the session's id (#174 SR6),
   * and it comes first: if it fails, no session is left behind.
   */
  async signIn(userId: number, userAgent?: unknown) {
    const sessionId = randomUUID();
    const access = await this.auth.issueTokenFor(userId, sessionId);
    const refreshToken = await this.open(userId, sessionId, userAgent);
    return { access, refreshToken };
  }

  private open(userId: number, sessionId: string, userAgent?: unknown) {
    return this.issue({
      user_id: userId,
      expires_at: new Date(Date.now() + REFRESH_TOKEN_TTL_MS),
      device: deviceOf(userAgent),
      session_id: sessionId,
    });
  }

  /** Swaps a refresh token for a new access token and a new refresh token. */
  async refresh(refreshToken: string, userAgent?: unknown) {
    return this.unitOfWork.run(async () => {
      const session = await this.refreshTokens.findActiveByHash(
        hash(refreshToken),
      );
      // the conditional revoke also stops a parallel refresh with the same token
      if (
        !session ||
        !(await this.refreshTokens.revokeIfActive(session.id, session.user_id))
      ) {
        throw new UnauthorizedException("Ungültiges Refresh-Token");
      }
      const { token } = this.auth.issueToken(session.users, session.session_id);
      // the new row keeps the login's expiry: a session ends 7 days after login.
      // #165 D2, D3: it keeps the session's id and start too; the device is
      // the current one if it can be read (a browser update shows up)
      const rotated = await this.issue({
        user_id: session.user_id,
        expires_at: session.expires_at,
        session_id: session.session_id,
        created_at: session.created_at,
        device: deviceOf(userAgent) ?? session.device,
      });
      return { token, refreshToken: rotated };
    });
  }

  /**
   * Ends the session; an unknown token is ignored. #165 review: by the
   * session, so a cookie another tab just rotated still signs this one out.
   */
  async logout(refreshToken: string): Promise<void> {
    const sessionId = await this.refreshTokens.revokeSessionOfToken(
      hash(refreshToken),
    );
    // #174 SR6: its live sockets end with it
    if (sessionId) this.realtime.disconnectSession(sessionId);
  }

  /** #165: the user's active sessions; the one of `refreshToken` is marked current. */
  async list(
    userId: number,
    refreshToken: string | undefined,
  ): Promise<SessionView[]> {
    // review SE2: by the session, not the row: another tab of this browser
    // may have rotated the cookie this request carries, revoking its row
    const current = refreshToken
      ? await this.refreshTokens.sessionIdOf(userId, hash(refreshToken))
      : null;
    const sessions = await this.refreshTokens.listActive(userId);
    return sessions.map((session) => ({
      id: session.session_id,
      device: session.device,
      created_at: session.created_at,
      last_used_at: session.last_used_at,
      current: session.session_id === current,
    }));
  }

  /** #165: signs one of the user's sessions out; 404 for an unknown or someone else's. */
  async revoke(userId: number, sessionId: string): Promise<void> {
    if (!(await this.refreshTokens.revokeSession(userId, sessionId))) {
      throw new NotFoundException("Sitzung nicht gefunden");
    }
    this.realtime.disconnectSession(sessionId);
  }

  /** Deletes expired sessions (revoked or not); returns how many. */
  deleteExpired(): Promise<number> {
    return this.refreshTokens.deleteExpired();
  }

  private async issue(
    row: Omit<NewRefreshToken, "token_hash">,
  ): Promise<string> {
    const refreshToken = randomBytes(32).toString("base64url");
    await this.refreshTokens.create({ ...row, token_hash: hash(refreshToken) });
    return refreshToken;
  }
}
