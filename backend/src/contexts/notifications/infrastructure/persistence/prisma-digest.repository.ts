import { Injectable } from "@nestjs/common";
import { PrismaUnitOfWork } from "../../../../shared/infrastructure/prisma/prisma-unit-of-work";
import { DigestRepository } from "../../application/ports/digest.repository";

/** The digest's reads and writes on Prisma (#161). */
@Injectable()
export class PrismaDigestRepository extends DigestRepository {
  constructor(private readonly unitOfWork: PrismaUnitOfWork) {
    super();
  }

  private get db() {
    return this.unitOfWork.client();
  }

  async now() {
    // the same type as created_at (timestamp without time zone), so Prisma
    // reads both the same way
    const [row] = await this.db.$queryRaw<
      { now: Date }[]
    >`SELECT LOCALTIMESTAMP(6) AS "now"`;
    return row.now;
  }

  async findSubscribers() {
    const rows = await this.db.email_preferences.findMany({
      where: { email_digest: true },
      select: {
        user_id: true,
        digest_frequency: true,
        last_digest_at: true,
        users: { select: { email: true } },
      },
      orderBy: { user_id: "asc" },
    });
    return rows.map(({ users, ...row }) => ({ ...row, email: users.email }));
  }

  findUnreadBetween(userId: number, from: Date, to: Date) {
    return this.db.notifications.findMany({
      where: {
        user_id: userId,
        is_read: { not: true },
        created_at: { gte: from, lt: to },
      },
      select: { type: true, text: true, created_at: true, chat_room_id: true },
      orderBy: { created_at: "asc" },
    });
  }

  async markDigested(userId: number, at: Date) {
    await this.db.email_preferences.update({
      where: { user_id: userId },
      data: { last_digest_at: at },
    });
  }
}
