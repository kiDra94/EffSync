import type { UserSettings } from "../../domain/user-settings";

/** The users' settings (table user_settings, decision Q8f; Prisma in infrastructure). */
export abstract class UserSettingsRepository {
  abstract find(userId: number): Promise<Partial<UserSettings> | null>;
  /** Saves the given fields, keeps the others, and answers the stored settings. */
  abstract save(
    userId: number,
    changes: Partial<UserSettings>,
  ): Promise<Partial<UserSettings>>;
}
