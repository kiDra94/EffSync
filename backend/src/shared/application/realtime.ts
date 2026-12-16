/**
 * Realtime messages to the browser (GOALS.md M20). Contexts publish through
 * RealtimePublisher; the Socket.io transport in shared/infrastructure/realtime
 * implements it. A user's sockets are in the channel `user_<id>`; a context
 * names its own channels (communication: `chat_<roomId>`).
 */
export abstract class RealtimePublisher {
  /** Sends an event to every socket of the user. */
  abstract toUser(userId: number, event: string, data: unknown): void;
  /** Sends an event to every socket in the channel. */
  abstract toChannel(channel: string, event: string, data: unknown): void;
  /** Puts every open socket of the user into the channel (M21). */
  abstract addUserToChannel(userId: number, channel: string): void;
  /** Removes every socket of the user from the channel. */
  abstract removeUserFromChannel(userId: number, channel: string): void;
}

/**
 * Ends live sockets when a session ends (#174 SR6, Vuln 6); the transport
 * implements it, identity-access calls it after a password change, a
 * sign-out and the like. The browser of a session that still lives
 * reconnects with a fresh token.
 */
export abstract class RealtimeSessions {
  /** Disconnects every socket of the user. */
  abstract disconnectUser(userId: number): void;
  /** Disconnects the sockets opened with the session's access tokens. */
  abstract disconnectSession(sessionId: string): void;
}

/** The channel of all sockets of a user. */
export function userChannel(userId: number): string {
  return `user_${userId}`;
}

/** The channel of the sockets of one session (#174 SR6). */
export function sessionChannel(sessionId: string): string {
  return `session_${sessionId}`;
}

/** Who a socket belongs to, once its handshake token is accepted. */
export interface RealtimeUser {
  userId: number;
  username: string;
  /** the session the access token belongs to (#174 SR6) */
  sessionId: string;
  /** when the access token expires, in ms since 1970; the socket ends then */
  expiresAt: number;
}

/**
 * Checks a socket's handshake token (port; identity-access implements it):
 * the user, or null if the socket must be refused (also for an invalid or
 * expired token, or one whose session has ended).
 */
export abstract class RealtimeAuthenticator {
  abstract authenticate(token: unknown): Promise<RealtimeUser | null>;
}

/** A context's channels a user's socket joins on connecting. */
export interface RealtimeChannelSource {
  channelsFor(userId: number): Promise<string[]>;
}

/** The channel sources of all contexts; each registers itself on start. */
export class RealtimeChannelRegistry {
  private readonly sources: RealtimeChannelSource[] = [];

  register(source: RealtimeChannelSource) {
    this.sources.push(source);
  }

  async channelsFor(userId: number): Promise<string[]> {
    const channels: string[] = [];
    for (const source of this.sources) {
      channels.push(...(await source.channelsFor(userId)));
    }
    return channels;
  }
}

/**
 * The Socket.io gateway options, shared by every gateway on the one server:
 * the origin is checked per request (the decorator runs before .env is
 * loaded) and only the frontend's origin is allowed (T13).
 */
export const REALTIME_GATEWAY_OPTIONS = {
  cors: {
    origin: (
      origin: string | undefined,
      callback: (err: Error | null, allow?: boolean) => void,
    ) =>
      callback(
        null,
        origin === (process.env.FRONTEND_URL || "http://localhost:5173"),
      ),
    credentials: true,
  },
};
