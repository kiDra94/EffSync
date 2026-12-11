import { ServiceUnavailableException } from "@nestjs/common";
import { DatabaseHealth } from "../application/database-health";
import { HealthController } from "./health.controller";

// #173 DK1 (D7): the container health check and the smoke test ask whether
// the backend and its database answer
describe("HealthController", () => {
  const controller = (reachable: boolean) =>
    new HealthController({
      reachable: jest.fn().mockResolvedValue(reachable),
    } as DatabaseHealth);

  it("says ok when the database answers", async () => {
    await expect(controller(true).check()).resolves.toEqual({ status: "ok" });
  });

  it("answers 503 when it doesn't", async () => {
    await expect(controller(false).check()).rejects.toBeInstanceOf(
      ServiceUnavailableException,
    );
  });
});
