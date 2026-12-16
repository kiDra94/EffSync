import { Logger } from "@nestjs/common";
import {
  OnGatewayConnection,
  OnGatewayDisconnect,
  OnGatewayInit,
  WebSocketGateway,
  WebSocketServer,
} from "@nestjs/websockets";
import type { Server, Socket } from "socket.io";
import {
  REALTIME_GATEWAY_OPTIONS,
  RealtimeAuthenticator,
  RealtimeChannelRegistry,
  RealtimePublisher,
  RealtimeSessions,
  sessionChannel,
  userChannel,
} from "../../application/realtime";

/**
 * The Socket.io transport (M20, until then modules/websocket): accepts a
 * socket with a valid token, puts it into its user's and its session's
 * channel and the channels the contexts name, and publishes events to
 * channels. A socket ends when its access token expires and when its
 * session or all of its user's sessions end (#174 SR6, RealtimeSessions).
 */
@WebSocketGateway(REALTIME_GATEWAY_OPTIONS)
export class SocketIoRealtime
  extends RealtimePublisher
  implements
    OnGatewayConnection,
    OnGatewayInit,
    OnGatewayDisconnect,
    RealtimeSessions
{
  @WebSocketServer()
  server!: Server;

  private readonly logger = new Logger(SocketIoRealtime.name);
  /** the expiry timer of each open socket, by socket id */
  private readonly expiries = new Map<string, NodeJS.Timeout>();

  constructor(
    private readonly authenticator: RealtimeAuthenticator,
    private readonly channels: RealtimeChannelRegistry,
  ) {
    super();
  }

  afterInit() {
    this.logger.log("WebSocket Gateway initialized!!!");
  }

  async handleConnection(client: Socket) {
    try {
      const auth = client.handshake.auth as { token?: unknown } | undefined;
      const user = auth?.token
        ? await this.authenticator.authenticate(auth.token)
        : null;
      if (!user) {
        this.logger.warn(`Connection refused: ${client.id} - invalid Token`);
        client.disconnect();
        return;
      }
      // it may have gone while the session was looked up
      if (client.disconnected) return;

      (client.data as { user?: unknown }).user = user;
      this.endAtExpiry(client, user.expiresAt);
      void client.join(userChannel(user.userId));
      void client.join(sessionChannel(user.sessionId));
      for (const channel of await this.channels.channelsFor(user.userId)) {
        void client.join(channel);
      }
      this.logger.log(`Client connected: ${client.id} - User ${user.userId}`);
    } catch (error) {
      this.logger.error(`Connection failed: ${client.id}`, error);
      client.disconnect();
    }
  }

  handleDisconnect(client: Socket) {
    clearTimeout(this.expiries.get(client.id));
    this.expiries.delete(client.id);
    this.logger.log(`Client ${client.id}: disconnected!`);
  }

  disconnectUser(userId: number) {
    this.safely("disconnect", () =>
      this.server.in(userChannel(userId)).disconnectSockets(true),
    );
  }

  disconnectSession(sessionId: string) {
    this.safely("disconnect", () =>
      this.server.in(sessionChannel(sessionId)).disconnectSockets(true),
    );
  }

  /** The socket ends with its access token; the browser reconnects with a new one. */
  private endAtExpiry(client: Socket, expiresAt: number) {
    const timer = setTimeout(
      () => client.disconnect(true),
      Math.max(0, expiresAt - Date.now()),
    );
    timer.unref();
    this.expiries.set(client.id, timer);
  }

  // publishing never fails the use case that already committed (the
  // gateway caught emit errors before M20 too)
  toUser(userId: number, event: string, data: unknown) {
    this.safely(event, () =>
      this.server.to(userChannel(userId)).emit(event, data),
    );
  }

  toChannel(channel: string, event: string, data: unknown) {
    this.safely(event, () => this.server.to(channel).emit(event, data));
  }

  addUserToChannel(userId: number, channel: string) {
    this.safely("join", () =>
      this.server.in(userChannel(userId)).socketsJoin(channel),
    );
  }

  removeUserFromChannel(userId: number, channel: string) {
    this.safely("leave", () =>
      this.server.in(userChannel(userId)).socketsLeave(channel),
    );
  }

  private safely(event: string, send: () => unknown) {
    try {
      send();
    } catch (error) {
      this.logger.error(`${event} emit failed`, error);
    }
  }
}
