import { Injectable } from "@nestjs/common";
import { PrismaUnitOfWork } from "../../../../shared/infrastructure/prisma/prisma-unit-of-work";
import {
  NewRefreshToken,
  RefreshTokenRepository,
} from "../../application/ports/refresh-token.repository";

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

  async revokeIfActive(id: number) {
    const { count } = await this.unitOfWork.client().refresh_tokens.updateMany({
      where: { id, revoked_at: null },
      data: { revoked_at: new Date() },
    });
    return count === 1;
  }

  async revokeActiveByHash(tokenHash: string) {
    await this.unitOfWork.client().refresh_tokens.updateMany({
      where: { token_hash: tokenHash, revoked_at: null },
      data: { revoked_at: new Date() },
    });
  }

  async revokeAllForUser(userId: number) {
    const { count } = await this.unitOfWork.client().refresh_tokens.updateMany({
      where: { user_id: userId, revoked_at: null },
      data: { revoked_at: new Date() },
    });
    return count;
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
    // review SE1: a refresh rotating this session right now holds the old
    // row; the update waits for it, then skips that row as revoked and can't
    // see the new one, which its snapshot predates. By then the refresh has
    // committed, so a second statement finds the rotated row.
    return (
      (await this.revokeActiveOf(userId, sessionId)) ||
      this.revokeActiveOf(userId, sessionId)
    );
  }

  private async revokeActiveOf(userId: number, sessionId: string) {
    const { count } = await this.unitOfWork.client().refresh_tokens.updateMany({
      where: {
        user_id: userId,
        session_id: sessionId,
        revoked_at: null,
        expires_at: { gt: new Date() },
      },
      data: { revoked_at: new Date() },
    });
    return count > 0;
  }

  async deleteExpired() {
    const { count } = await this.unitOfWork.client().refresh_tokens.deleteMany({
      where: { expires_at: { lt: new Date() } },
    });
    return count;
  }
}
