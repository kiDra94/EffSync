import { Injectable, Logger } from "@nestjs/common";
import {
  buildDigest,
  digestFrequency,
  digestWindowStart,
  isDigestDue,
} from "../domain/digest";
import { EmailService } from "./email.service";
import { DigestRepository } from "./ports/digest.repository";

/**
 * The e-mail digest (#161, F13, P4): every user with the digest on and due
 * today gets one mail with their unread notifications since the last digest,
 * or none when there is nothing new.
 */
@Injectable()
export class DigestService {
  private readonly logger = new Logger(DigestService.name);

  constructor(
    private readonly digests: DigestRepository,
    private readonly email: EmailService,
  ) {}

  /**
   * One run. `today` decides who is due (weekly: Mondays in Vienna); the
   * windows use the database's clock. The number of digests sent.
   */
  async sendDue(today = new Date()): Promise<number> {
    const now = await this.digests.now();
    let sent = 0;
    for (const subscriber of await this.digests.findSubscribers()) {
      const frequency = digestFrequency(subscriber.digest_frequency);
      if (!isDigestDue(frequency, today)) continue;
      try {
        const from = digestWindowStart(
          frequency,
          subscriber.last_digest_at,
          now,
        );
        const notifications = await this.digests.findUnreadBetween(
          subscriber.user_id,
          from,
          now,
        );
        if (notifications.length > 0 && subscriber.email) {
          const ok = await this.email.sendDigestEmail(
            subscriber.user_id,
            subscriber.email,
            frequency,
            buildDigest(notifications),
          );
          // a failed send keeps the window, so the next run includes it
          if (!ok) continue;
          sent++;
        }
        await this.digests.markDigested(subscriber.user_id, now);
      } catch (error) {
        this.logger.error(
          `Digest for user ${subscriber.user_id} failed`,
          error,
        );
      }
    }
    return sent;
  }
}
