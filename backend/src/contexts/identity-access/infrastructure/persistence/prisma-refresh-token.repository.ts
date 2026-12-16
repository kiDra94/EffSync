import { Injectable } from "@nestjs/common";
import type { Prisma } from "@prisma/client";
import { PrismaUnitOfWork } from "../../../../shared/infrastructure/prisma/prisma-unit-of-work";
import {
  NewRefreshToken,
  RefreshTokenRepository,
} from "../../application/ports/refresh-token.repository";

/** The first key of the advisory lock on a user's sessions (#165). */
export const SESSION_LOCK = 165;

/** Sessions on Prisma; joins the use case's open transaction (unit of work). */
@Injectable()
export class PrismaRefreshTokenRepository extends RefreshTokenRepository {
  constructor(private readonly unitOfWork: PrismaUnitOfWork) {
    super();
  }

  create(token: NewRefreshToken) {
    return this.unitOfWork.client().refresh_tokens.create({
      data: token,
      select: { id: true },
    });
  }

  findActiveByHash(tokenHash: string) {
    return this.unitOfWork.client().refresh_tokens.findFirst({
      where: {
        token_hash: tokenHash,
        revoked_at: null,
        expires_at: { gt: new Date() },
      },
      include: {
        // by role id, as login reads them (review M37)
        users: {
          include: {
            user_roles: {
              include: { roles: true },
              orderBy: { role_id: "asc" },
            },
          },
        },
      },
    });
  }

  async revokeIfActive(id: number, userId: number) {
    return this.underSessionLock(userId, async (db) => {
      const { count } = await db.refresh_tokens.updateMany({
        where: { id, revoked_at: null },
        data: { revoked_at: new Date() },
      });
      return count === 1;
    });
  }

  async revokeSessionOfToken(tokenHash: string) {
    const row = await this.unitOfWork.client().refresh_tokens.findUnique({
      where: { token_hash: tokenHash },
      select: { user_id: true, session_id: true },
    });
    if (!row) return null;
    await this.revokeSession(row.user_id, row.session_id);
    return row.session_id;
  }

  async isSessionActive(userId: number, sessionId: string) {
    const row = await this.unitOfWork.client().refresh_tokens.findFirst({
      where: {
        user_id: userId,
        session_id: sessionId,
        revoked_at: null,
        expires_at: { gt: new Date() },
      },
      select: { id: true },
    });
    return row !== null;
  }

  async revokeAllForUser(userId: number) {
    return this.underSessionLock(userId, async (db) => {
      const { count } = await db.refresh_tokens.updateMany({
        where: { user_id: userId, revoked_at: null },
        data: { revoked_at: new Date() },
      });
      return count;
    });
  }

  listActive(userId: number) {
    return this.unitOfWork.client().refresh_tokens.findMany({
      where: {
        user_id: userId,
        revoked_at: null,
        expires_at: { gt: new Date() },
      },
      select: {
        session_id: true,
        device: true,
        created_at: true,
        last_used_at: true,
      },
      orderBy: [{ last_used_at: "desc" }, { id: "desc" }],
    });
  }

  async sessionIdOf(userId: number, tokenHash: string) {
    const row = await this.unitOfWork.client().refresh_tokens.findFirst({
      where: { user_id: userId, token_hash: tokenHash },
      select: { session_id: true },
    });
    return row?.session_id ?? null;
  }

  async revokeSession(userId: number, sessionId: string) {
    return this.underSessionLock(userId, async (db) => {
      const { count } = await db.refresh_tokens.updateMany({
        where: {
          user_id: userId,
          session_id: sessionId,
          revoked_at: null,
          expires_at: { gt: new Date() },
        },
        data: { revoked_at: new Date() },
      });
      return count > 0;
    });
  }

  /**
   * Review #165: a refresh revokes a row and inserts its successor in one
   * transaction. A revoke running beside it (sign-out, logout, password or
   * 2FA change) would wait for the old row, skip it as revoked, and miss the
   * new one, which its snapshot predates; the session would live on. So every
   * change to a user's sessions first takes this lock, held until its
   * transaction ends: the second one starts only after the first committed,
   * and its statements see what the first wrote.
   */
  private underSessionLock<T>(
    userId: number,
    work: (db: Prisma.TransactionClient) => Promise<T>,
  ): Promise<T> {
    return this.unitOfWork.run(async () => {
      const db = this.unitOfWork.client();
      await db.$executeRaw`SELECT pg_advisory_xact_lock(${SESSION_LOCK}::int, ${userId}::int)`;
      return work(db);
    });
  }

  async deleteExpired() {
    const { count } = await this.unitOfWork.client().refresh_tokens.deleteMany({
      where: { expires_at: { lt: new Date() } },
    });
    return count;
  }
}
