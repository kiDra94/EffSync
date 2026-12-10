import { EmailPreferencesService } from "./email-preferences.service";
import type { EmailPreferenceRepository } from "./ports/email.repository";

// #161 (review CM2): switching the digest on starts its window fresh
describe("EmailPreferencesService.update", () => {
  let preferences: { find: jest.Mock; upsert: jest.Mock };
  let service: EmailPreferencesService;

  beforeEach(() => {
    preferences = { find: jest.fn(), upsert: jest.fn() };
    service = new EmailPreferencesService(
      preferences as unknown as EmailPreferenceRepository,
    );
  });

  it("clears the last digest when the digest is switched on", async () => {
    preferences.find.mockResolvedValue({ email_digest: false });

    await service.update(5, { email_digest: true });

    expect(preferences.upsert).toHaveBeenCalledWith(5, {
      email_digest: true,
      last_digest_at: null,
    });
  });

  it("clears it for a user without preferences too", async () => {
    preferences.find.mockResolvedValue(null);

    await service.update(5, { email_digest: true });

    expect(preferences.upsert).toHaveBeenCalledWith(5, {
      email_digest: true,
      last_digest_at: null,
    });
  });

  it("keeps it when the digest was on already or other options change", async () => {
    preferences.find.mockResolvedValue({ email_digest: true });

    await service.update(5, { email_digest: true });
    await service.update(5, { digest_frequency: "weekly" });
    await service.update(5, { email_digest: false });

    expect(preferences.upsert.mock.calls).toEqual([
      [5, { email_digest: true }],
      [5, { digest_frequency: "weekly" }],
      [5, { email_digest: false }],
    ]);
  });
});
