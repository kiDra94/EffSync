import { Injectable } from "@nestjs/common";
import {
  CALENDAR_DEFAULTS,
  DEFAULT_THEME,
  type UserSettings,
} from "../domain/user-settings";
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
      // #147 FE16 (decision K15): the stored calendar settings over the defaults
      calendar_hide_completed:
        stored?.calendar_hide_completed ??
        CALENDAR_DEFAULTS.calendar_hide_completed,
      calendar_only_mine:
        stored?.calendar_only_mine ?? CALENDAR_DEFAULTS.calendar_only_mine,
      calendar_show_lessons:
        stored?.calendar_show_lessons ??
        CALENDAR_DEFAULTS.calendar_show_lessons,
      calendar_day_start:
        stored?.calendar_day_start ?? CALENDAR_DEFAULTS.calendar_day_start,
    };
  }
}
