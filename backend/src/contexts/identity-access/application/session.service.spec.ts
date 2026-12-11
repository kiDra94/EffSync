import { NotFoundException, UnauthorizedException } from "@nestjs/common";
import { createHash } from "node:crypto";
import { SessionService, REFRESH_TOKEN_TTL_MS } from "./session.service";
import { RefreshTokenRepository } from "./ports/refresh-token.repository";
import { AuthService } from "./auth.service";
import { UnitOfWork } from "../../../shared/application/unit-of-work";
import type { Transaction } from "../../../shared/domain/transaction";

// T51, decision Q8b (M12): refresh tokens are stored hashed, rotate on refresh,
// and logout revokes only the current session
describe("SessionService", () => {
  const user = {
    user_id: 7,
    username: "ffuchs",
    user_roles: [{ roles: { name: "Student" } }],
  };
  const sha256 = (value: string) =>
    createHash("sha256").update(value).digest("hex");

  let repository: Record<keyof RefreshTokenRepository, jest.Mock>;
  let auth: { issueToken: jest.Mock };
  let unitOfWork: { run: jest.Mock };
  let sessions: SessionService;

  beforeEach(() => {
    repository = {
      create: jest.fn().mockResolvedValue({ id: 1 }),
      findActiveByHash: jest.fn(),
      revokeIfActive: jest.fn().mockResolvedValue(true),
      revokeSessionOfToken: jest.fn().mockResolvedValue(undefined),
      revokeAllForUser: jest.fn(),
      listActive: jest.fn(),
      sessionIdOf: jest.fn().mockResolvedValue(null),
      revokeSession: jest.fn().mockResolvedValue(true),
      deleteExpired: jest.fn().mockResolvedValue(4),
    };
    auth = { issueToken: jest.fn().mockReturnValue({ token: "access.jwt" }) };
    unitOfWork = {
      run: jest.fn((work: (tx: Transaction) => Promise<unknown>) =>
        work({} as Transaction),
      ),
    };
    sessions = new SessionService(
      repository as unknown as RefreshTokenRepository,
      auth as unknown as AuthService,
      unitOfWork as unknown as UnitOfWork,
    );
  });

  it("starts a session with a random refresh token and stores only its hash, valid 7 days", async () => {
    const before = Date.now();
    const refreshToken = await sessions.start(7);

    expect(refreshToken).toMatch(/^[\w-]{43}$/);
    const [[row]] = repository.create.mock.calls as [
      [
        {
          user_id: number;
          token_hash: string;
          expires_at: Date;
        },
      ],
    ];
    expect(row.user_id).toBe(7);
    expect(row.token_hash).toBe(sha256(refreshToken));
    expect(row.token_hash).not.toContain(refreshToken);
    expect(row.expires_at.getTime()).toBeGreaterThanOrEqual(
      before + REFRESH_TOKEN_TTL_MS,
    );
  });

  it("rotates on refresh: revokes the old row and issues a new access and refresh token in one unit of work", async () => {
    const loginExpiry = new Date("2026-11-14T08:00:00Z");
    repository.findActiveByHash.mockResolvedValue({
      id: 3,
      user_id: 7,
      expires_at: loginExpiry,
      users: user,
    });

    const result = await sessions.refresh("old-refresh-token");

    expect(repository.findActiveByHash).toHaveBeenCalledWith(
      sha256("old-refresh-token"),
    );
    // review #165: under the lock on the user's sessions
    expect(repository.revokeIfActive).toHaveBeenCalledWith(3, 7);
    expect(repository.create).toHaveBeenCalledTimes(1);
    expect(unitOfWork.run).toHaveBeenCalledTimes(1);
    expect(auth.issueToken).toHaveBeenCalledWith(user);
    expect(result.token).toBe("access.jwt");
    expect(result.refreshToken).not.toBe("old-refresh-token");
    // T51: the session ends 7 days after the login, rotation doesn't extend it
    const [[row]] = repository.create.mock.calls as [
      [{ user_id: number; expires_at: Date }],
    ];
    expect(row).toMatchObject({ user_id: 7, expires_at: loginExpiry });
  });

  it("rejects an unknown, revoked or expired refresh token with 401", async () => {
    repository.findActiveByHash.mockResolvedValue(null);

    await expect(sessions.refresh("unknown")).rejects.toThrow(
      UnauthorizedException,
    );
    expect(repository.create).not.toHaveBeenCalled();
  });

  it("rejects a token that a parallel refresh already rotated", async () => {
    repository.findActiveByHash.mockResolvedValue({ id: 3, users: user });
    repository.revokeIfActive.mockResolvedValue(false);

    await expect(sessions.refresh("raced")).rejects.toThrow(
      UnauthorizedException,
    );
    expect(repository.create).not.toHaveBeenCalled();
  });

  it("revokes the session on logout by its hash in one query", async () => {
    await expect(sessions.logout("current")).resolves.toBeUndefined();

    expect(repository.revokeSessionOfToken).toHaveBeenCalledWith(
      sha256("current"),
    );
    expect(repository.findActiveByHash).not.toHaveBeenCalled();
  });

  // #165: the device and the session travel with the rows
  const FIREFOX =
    "Mozilla/5.0 (X11; Linux x86_64; rv:133.0) Gecko/20100101 Firefox/133.0";
  const CHROME_WINDOWS =
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";
  const createdRow = () =>
    (repository.create.mock.calls as [[Record<string, unknown>]])[0][0];

  it("stores only the short device label on sign-in and leaves the session id and start to the database", async () => {
    await sessions.start(7, FIREFOX);

    const row = createdRow();
    expect(row.device).toBe("Firefox · Linux");
    expect(JSON.stringify(row)).not.toContain("Mozilla");
    expect(row).not.toHaveProperty("session_id");
    expect(row).not.toHaveProperty("created_at");
  });

  it("stores null as the device when the sign-in sends no readable user agent", async () => {
    await sessions.start(7);

    expect(createdRow().device).toBeNull();
  });

  describe("refresh carries the session", () => {
    const signedIn = new Date("2026-12-10T08:00:00Z");
    const session = {
      id: 3,
      user_id: 7,
      session_id: "4c1e0c52-6f0f-4c35-9d0a-2a4f1f0d1b11",
      created_at: signedIn,
      expires_at: new Date("2026-12-17T08:00:00Z"),
      device: "Firefox · Linux",
      users: user,
    };

    it("keeps the id, the start and the expiry, and takes the current device", async () => {
      repository.findActiveByHash.mockResolvedValue(session);

      await sessions.refresh("old", CHROME_WINDOWS);

      expect(createdRow()).toMatchObject({
        session_id: session.session_id,
        created_at: signedIn,
        expires_at: session.expires_at,
        device: "Chrome · Windows",
      });
    });

    it("keeps the old device when the refresh sends none", async () => {
      repository.findActiveByHash.mockResolvedValue(session);

      await sessions.refresh("old");

      expect(createdRow().device).toBe("Firefox · Linux");
    });
  });

  describe("list", () => {
    const row = (id: string, device: string | null) => ({
      session_id: id,
      device,
      created_at: new Date("2026-12-10T08:00:00Z"),
      last_used_at: new Date("2026-12-11T08:00:00Z"),
    });

    it("lists the user's active sessions and marks the cookie's one by its session id", async () => {
      repository.listActive.mockResolvedValue([
        row("id-mine", "Firefox · Linux"),
        row("id-other", null),
      ]);
      repository.sessionIdOf.mockResolvedValue("id-mine");

      const list = await sessions.list(7, "mine");

      expect(repository.listActive).toHaveBeenCalledWith(7);
      // review SE2: by the session, so a cookie another tab just rotated
      // (its row revoked) still marks it; only the user's own rows count
      expect(repository.sessionIdOf).toHaveBeenCalledWith(7, sha256("mine"));
      expect(list).toEqual([
        {
          id: "id-mine",
          device: "Firefox · Linux",
          created_at: new Date("2026-12-10T08:00:00Z"),
          last_used_at: new Date("2026-12-11T08:00:00Z"),
          current: true,
        },
        expect.objectContaining({
          id: "id-other",
          device: null,
          current: false,
        }),
      ]);
    });

    it("marks none without a cookie", async () => {
      repository.listActive.mockResolvedValue([row("id-mine", null)]);

      const [only] = await sessions.list(7, undefined);

      expect(only.current).toBe(false);
      expect(repository.sessionIdOf).not.toHaveBeenCalled();
    });
  });

  it("revokes one of the user's sessions by its id", async () => {
    await sessions.revoke(7, "id-1");

    expect(repository.revokeSession).toHaveBeenCalledWith(7, "id-1");
  });

  it("answers someone else's or an unknown session with 404", async () => {
    repository.revokeSession.mockResolvedValue(false);

    await expect(sessions.revoke(7, "id-x")).rejects.toThrow(NotFoundException);
  });

  it("deletes expired sessions, so the table doesn't grow without limit", async () => {
    await expect(sessions.deleteExpired()).resolves.toBe(4);
  });
});
