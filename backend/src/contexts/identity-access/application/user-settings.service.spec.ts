import type { UserSettingsRepository } from "./ports/user-settings.repository";
import { UserSettingsService } from "./user-settings.service";
import { CALENDAR_DEFAULTS } from "../domain/user-settings";

// T68, decision Q8f (M25): the theme per user, light until changed;
// #147 FE4 (decision L2): the language per user, null until the user chooses
// (the frontend then shows German, or the language picked before login)
describe("UserSettingsService", () => {
  let repository: { find: jest.Mock; save: jest.Mock };
  let service: UserSettingsService;

  beforeEach(() => {
    repository = {
      find: jest.fn().mockResolvedValue(null),
      save: jest.fn(),
    };
    service = new UserSettingsService(
      repository as unknown as UserSettingsRepository,
    );
  });

  it("answers light and no language for a user who never chose", async () => {
    await expect(service.find(4)).resolves.toEqual({
      ...CALENDAR_DEFAULTS,
      theme: "light",
      language: null,
    });
  });

  it("answers the stored settings", async () => {
    repository.find.mockResolvedValue({ theme: "dark", language: "en" });

    await expect(service.find(4)).resolves.toEqual({
      ...CALENDAR_DEFAULTS,
      theme: "dark",
      language: "en",
    });
    expect(repository.find).toHaveBeenCalledWith(4);
  });

  it("stores a change and answers what was saved, in one round trip", async () => {
    repository.save.mockResolvedValue({ theme: "system", language: "en" });

    await expect(service.update(4, { theme: "system" })).resolves.toEqual({
      ...CALENDAR_DEFAULTS,
      theme: "system",
      language: "en",
    });
    expect(repository.save).toHaveBeenCalledWith(4, { theme: "system" });
    expect(repository.find).not.toHaveBeenCalled();
  });

  it("fills in the defaults for fields that were never set", async () => {
    repository.save.mockResolvedValue({ language: "en" });

    await expect(service.update(4, { language: "en" })).resolves.toEqual({
      ...CALENDAR_DEFAULTS,
      theme: "light",
      language: "en",
    });
  });

  // #147 FE16 (decision K15): stored calendar settings win over the defaults
  it("answers the stored calendar settings over the defaults", async () => {
    repository.find.mockResolvedValue({
      theme: "dark",
      calendar_day_start: 9,
      calendar_only_mine: true,
    });
    await expect(service.find(4)).resolves.toEqual({
      ...CALENDAR_DEFAULTS,
      theme: "dark",
      language: null,
      calendar_day_start: 9,
      calendar_only_mine: true,
    });
  });
});
