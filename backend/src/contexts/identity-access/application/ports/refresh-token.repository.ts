import type { Prisma } from "@prisma/client";

type RefreshTokenWithUser = Prisma.refresh_tokensGetPayload<{
  include: { users: { include: { user_roles: { include: { roles: true } } } } };
}>;

/** A new session: only the refresh token's SHA-256 hash is stored. */
export interface NewRefreshToken {
  user_id: number;
  token_hash: string;
  expires_at: Date;
  /** #165 D3: "Firefox · Linux", or null when unknown */
  device: string | null;
  /** #165 D2: a rotation carries the session's id and start; a sign-in leaves them to the database */
  session_id?: string;
  created_at?: Date;
}

/** #165: an active session as the profile lists it. */
interface ActiveSession {
  session_id: string;
  device: string | null;
  created_at: Date;
  last_used_at: Date;
}

/** Login sessions (decision Q8b): rows hold only the token's hash. */
export abstract class RefreshTokenRepository {
  abstract create(token: NewRefreshToken): Promise<{ id: number }>;
  /** The not revoked, not expired session with this hash, with its user and roles. */
  abstract findActiveByHash(
    tokenHash: string,
  ): Promise<RefreshTokenWithUser | null>;
  /**
   * Revokes the row if it is still active; false if someone else revoked it
   * first. Like every revoke here, it waits for the user's other session
   * changes (review #165): call it inside the refresh's unit of work, so the
   * rotation finishes before anyone else touches the user's sessions.
   */
  abstract revokeIfActive(id: number, userId: number): Promise<boolean>;
  /**
   * Ends the session this token belongs to, even if another tab rotated it
   * already; its id, or null for an unknown token (#174 SR6: its sockets end).
   */
  abstract revokeSessionOfToken(tokenHash: string): Promise<string | null>;
  /** Revokes all active sessions of the user (password change, M13); returns how many. */
  abstract revokeAllForUser(userId: number): Promise<number>;
  /** #165: the user's not revoked, not expired sessions, the latest use first. */
  abstract listActive(userId: number): Promise<ActiveSession[]>;
  /** #165: the session of the user's row with this hash, revoked or not; null if none. */
  abstract sessionIdOf(
    userId: number,
    tokenHash: string,
  ): Promise<string | null>;
  /** #174 SR6: whether the user's session with this id is neither revoked nor expired. */
  abstract isSessionActive(userId: number, sessionId: string): Promise<boolean>;
  /** #165: revokes the user's active session with this id; false if there is none. */
  abstract revokeSession(userId: number, sessionId: string): Promise<boolean>;
  /** Deletes the rows whose expiry has passed; returns how many. */
  abstract deleteExpired(): Promise<number>;
}
