import type { DigestService } from "../application/digest.service";
import { DigestJobs } from "./digest.jobs";

// @nestjs/schedule 12 exports only its public API, so the metadata key that
// @Cron() writes is spelled out (a renamed key leaves the options undefined)
const SCHEDULE_CRON_OPTIONS = "SCHEDULE_CRON_OPTIONS";

// #161 (P5): the digest runs daily at 07:00 Vienna time, and a failing run
// doesn't crash the scheduler
describe("DigestJobs", () => {
  it("runs daily at 07:00 in Vienna", () => {
    const options = Reflect.getMetadata(
      SCHEDULE_CRON_OPTIONS,
      Object.getOwnPropertyDescriptor(DigestJobs.prototype, "sendDigests")
        ?.value as object,
    ) as { cronTime: string; timeZone: string };

    expect(options.cronTime).toBe("0 7 * * *");
    expect(options.timeZone).toBe("Europe/Vienna");
  });

  it("logs a failing run instead of throwing", async () => {
    const digests = {
      sendDue: jest.fn().mockRejectedValue(new Error("db down")),
    };
    const jobs = new DigestJobs(digests as unknown as DigestService);

    await expect(jobs.sendDigests()).resolves.toBeUndefined();
    expect(digests.sendDue).toHaveBeenCalled();
  });
});
