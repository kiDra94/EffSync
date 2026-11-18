import { Injectable } from "@nestjs/common";
import { DEFAULT_THEME, type UserSettings } from "../domain/user-settings";
import { UserSettingsRepository } from "./ports/user-settings.repository";

/**
 * The signed-in user's settings (T68, decision Q8f, M25): stored on the
 * server, so the theme and (#147 FE4, decision L2) the language follow the
 * user to every browser and device.
 */
@Injectable()
export class UserSettingsService {
  constructor(private readonly settings: UserSettingsRepository) {}

  async find(userId: number): Promise<UserSettings> {
    return this.withDefaults(await this.settings.find(userId));
  }

  /** Saves the given fields and answers all settings. */
  async update(userId: number, changes: Partial<UserSettings>) {
    return this.withDefaults(await this.settings.save(userId, changes));
  }

  private withDefaults(stored: Partial<UserSettings> | null): UserSettings {
    return {
      theme: stored?.theme ?? DEFAULT_THEME,
      language: stored?.language ?? null,
    };
  }
}
