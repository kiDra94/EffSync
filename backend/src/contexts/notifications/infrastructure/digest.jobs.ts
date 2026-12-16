import { Injectable, Logger } from "@nestjs/common";
import { Cron } from "@nestjs/schedule";
import { DigestService } from "../application/digest.service";
import { DIGEST_TIME_ZONE } from "../domain/digest";

/**
 * The digest's schedule (#161, P5): every day at 07:00 Vienna time, whatever
 * the server's time zone. The cron scheduler is registered by
 * `ScheduleModule.forRoot()` in AppModule. A failing run is logged.
 */
@Injectable()
export class DigestJobs {
  private readonly logger = new Logger(DigestJobs.name);

  constructor(private readonly digests: DigestService) {}

  @Cron("0 7 * * *", { name: "email-digest", timeZone: DIGEST_TIME_ZONE })
  async sendDigests() {
    try {
      const sent = await this.digests.sendDue();
      this.logger.log(`Sent ${sent} digest(s)`);
    } catch (error) {
      this.logger.error("Error during the digest run:", error);
    }
  }
}
