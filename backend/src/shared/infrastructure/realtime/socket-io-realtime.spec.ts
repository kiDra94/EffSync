import { JwtService } from "@nestjs/jwt";
import { Socket } from "socket.io";
import { PermissionsService } from "../../../contexts/identity-access/application";
import type { RefreshTokenRepository } from "../../../contexts/identity-access/application/ports/refresh-token.repository";
import { JwtRealtimeAuthenticator } from "../../../contexts/identity-access/infrastructure/jwt-realtime-authenticator";
import { ChatRealtime } from "../../../contexts/communication/application/chat-realtime";
import type { ChatRoomRepository } from "../../../contexts/communication/application/ports/chat-room.repository";
import {
  RealtimeChannelRegistry,
  type RealtimePublisher,
} from "../../application/realtime";
import { SocketIoRealtime } from "./socket-io-realtime";

// the shared Socket.io transport (M20; the connection tests were the
// WebsocketGateway's, M6 and M8), wired with the real authenticator and the
// chat's channel source
describe("SocketIoRealtime", () => {
  let realtime: SocketIoRealtime;
  let chat: ChatRealtime;
  let permissions: { hasPermission: jest.Mock };
  let jwt: { verify: jest.Mock };
  let refreshTokens: { isSessionActive: jest.Mock };
  let disconnectSockets: jest.Mock;
  // the token expires in 15 minutes
  const EXP = Math.floor(Date.now() / 1000) + 15 * 60;
  let rooms: { findActiveRoomIds: jest.Mock };
  let socketsLeave: jest.Mock;
  let serverIn: jest.Mock;
  let emit: jest.Mock;
  let serverTo: jest.Mock;

  beforeEach(() => {
    permissions = { hasPermission: jest.fn().mockResolvedValue(true) };
    jwt = {
      verify: jest
        .fn()
        .mockReturnValue({ sub: 4, username: "felix", sid: "s-1", exp: EXP }),
    };
    refreshTokens = { isSessionActive: jest.fn().mockResolvedValue(true) };
    rooms = { findActiveRoomIds: jest.fn().mockResolvedValue([2]) };
    const registry = new RealtimeChannelRegistry();
    realtime = new SocketIoRealtime(
      new JwtRealtimeAuthenticator(
        jwt as unknown as JwtService,
        permissions as unknown as PermissionsService,
        refreshTokens as unknown as RefreshTokenRepository,
      ),
      registry,
    );
    chat = new ChatRealtime(
      rooms as unknown as ChatRoomRepository,
      registry,
      realtime as RealtimePublisher,
    );
    chat.onModuleInit();
    socketsLeave = jest.fn();
    disconnectSockets = jest.fn();
    serverIn = jest.fn(() => ({ socketsLeave, disconnectSockets }));
    emit = jest.fn();
    serverTo = jest.fn(() => ({ emit }));
    realtime.server = { to: serverTo, in: serverIn } as never;
  });

  // T54 (M8 review): the socket is as protected as the chat REST routes (view_dashboard)
  describe("handleConnection", () => {
    const connecting = (auth: object = { token: "jwt" }) =>
      ({
        id: "socket-1",
        handshake: { auth },
        data: {},
        disconnected: false,
        join: jest.fn(),
        disconnect: jest.fn(),
      }) as unknown as Socket & { join: jest.Mock; disconnect: jest.Mock };

    it("joins the user's channel and rooms when the user has view_dashboard", async () => {
      const socket = connecting();

      await realtime.handleConnection(socket);

      expect(permissions.hasPermission).toHaveBeenCalledWith(
        4,
        "view_dashboard",
      );
      expect(socket.join).toHaveBeenCalledWith("user_4");
      expect(socket.join).toHaveBeenCalledWith("session_s-1");
      expect(socket.join).toHaveBeenCalledWith("chat_2");
      expect(refreshTokens.isSessionActive).toHaveBeenCalledWith(4, "s-1");
      expect((socket.data as { user?: unknown }).user).toEqual({
        userId: 4,
        username: "felix",
        sessionId: "s-1",
        expiresAt: EXP * 1000,
      });
      expect(socket.disconnect).not.toHaveBeenCalled();
      realtime.handleDisconnect(socket);
    });

    // #174 SR6 (Vuln 6): a token from before the fix, or of a session that ended
    it("disconnects a token without a session or of an ended session", async () => {
      jwt.verify.mockReturnValueOnce({ sub: 4, username: "felix", exp: EXP });
      const withoutSession = connecting();
      await realtime.handleConnection(withoutSession);
      expect(withoutSession.disconnect).toHaveBeenCalled();
      expect(withoutSession.join).not.toHaveBeenCalled();

      refreshTokens.isSessionActive.mockResolvedValue(false);
      const ended = connecting();
      await realtime.handleConnection(ended);
      expect(ended.disconnect).toHaveBeenCalled();
      expect(ended.join).not.toHaveBeenCalled();
    });

    it("disconnects the socket when its token expires, and not after it closed", async () => {
      jest.useFakeTimers({ now: (EXP - 60) * 1000 });
      try {
        const socket = connecting();
        await realtime.handleConnection(socket);

        jest.advanceTimersByTime(59_000);
        expect(socket.disconnect).not.toHaveBeenCalled();
        jest.advanceTimersByTime(1_000);
        expect(socket.disconnect).toHaveBeenCalledWith(true);

        const closed = connecting();
        await realtime.handleConnection(closed);
        realtime.handleDisconnect(closed);
        jest.advanceTimersByTime(120_000);
        expect(closed.disconnect).not.toHaveBeenCalled();
      } finally {
        jest.useRealTimers();
      }
    });

    it("disconnects a user without view_dashboard before joining anything", async () => {
      permissions.hasPermission.mockResolvedValue(false);
      const socket = connecting();

      await realtime.handleConnection(socket);

      expect(socket.disconnect).toHaveBeenCalled();
      expect(socket.join).not.toHaveBeenCalled();
    });

    it("disconnects a socket without a token or with an invalid one", async () => {
      const withoutToken = connecting({});
      await realtime.handleConnection(withoutToken);
      expect(withoutToken.disconnect).toHaveBeenCalled();

      jwt.verify.mockImplementation(() => {
        throw new Error("invalid signature");
      });
      const invalid = connecting();
      await realtime.handleConnection(invalid);
      expect(invalid.disconnect).toHaveBeenCalled();
      expect(invalid.join).not.toHaveBeenCalled();
    });

    // review M20 (4): a failing channel lookup is logged as such and refused
    it("disconnects when the channels can't be read", async () => {
      rooms.findActiveRoomIds.mockRejectedValue(new Error("db down"));
      const socket = connecting();

      await realtime.handleConnection(socket);

      expect(socket.disconnect).toHaveBeenCalled();
    });
  });

  // review M20 (3): an emit error doesn't fail the use case that called it
  it("swallows and logs a failing emit", () => {
    realtime.server = undefined as never;

    expect(() => realtime.toUser(4, "task:locked", {})).not.toThrow();
  });

  // #174 SR6: identity-access ends the sockets of a user or of a session
  it("disconnects the sockets of a user and of a session", () => {
    realtime.disconnectUser(4);
    realtime.disconnectSession("s-1");

    expect(serverIn).toHaveBeenNthCalledWith(1, "user_4");
    expect(serverIn).toHaveBeenNthCalledWith(2, "session_s-1");
    expect(disconnectSockets).toHaveBeenCalledTimes(2);
    expect(disconnectSockets).toHaveBeenCalledWith(true);
  });

  it("unsubscribes all sockets of a removed member from the room", () => {
    chat.unsubscribeUserFromRoom(5, 2);

    expect(serverIn).toHaveBeenCalledWith("user_5");
    expect(socketsLeave).toHaveBeenCalledWith("chat_2");
  });

  // the event names stay the frontend's (M20 risk)
  it("publishes to a user's channel and to a named channel", () => {
    realtime.toUser(4, "notification:new", { id: 1 });
    realtime.toChannel("chat_2", "chat:new", { id: 2 });

    expect(serverTo).toHaveBeenNthCalledWith(1, "user_4");
    expect(emit).toHaveBeenNthCalledWith(1, "notification:new", { id: 1 });
    expect(serverTo).toHaveBeenNthCalledWith(2, "chat_2");
    expect(emit).toHaveBeenNthCalledWith(2, "chat:new", { id: 2 });
  });
});
