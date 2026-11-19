import { Injectable } from "@nestjs/common";
import { PrismaUnitOfWork } from "../../../../shared/infrastructure/prisma/prisma-unit-of-work";
import { UserSettingsRepository } from "../../application/ports/user-settings.repository";
import {
  LANGUAGES,
  THEMES,
  type Language,
  type Theme,
  type UserSettings,
} from "../../domain/user-settings";

const isTheme = (value: string): value is Theme =>
  (THEMES as readonly string[]).includes(value);
const isLanguage = (value: string | null): value is Language =>
  value !== null && (LANGUAGES as readonly string[]).includes(value);

// a value the app doesn't know (edited by hand) counts as none
function toSettings(row: {
  theme: string;
  language: string | null;
  calendar_hide_completed: boolean;
  calendar_only_mine: boolean;
  calendar_show_lessons: boolean;
  calendar_day_start: number;
}): Partial<UserSettings> {
  const settings: Partial<UserSettings> = {
    calendar_hide_completed: row.calendar_hide_completed,
    calendar_only_mine: row.calendar_only_mine,
    calendar_show_lessons: row.calendar_show_lessons,
    calendar_day_start: row.calendar_day_start,
  };
  if (isTheme(row.theme)) settings.theme = row.theme;
  if (isLanguage(row.language)) settings.language = row.language;
  return settings;
}

/** The users' settings on Prisma (table user_settings, decision Q8f, M25; language #147 FE4). */
@Injectable()
export class PrismaUserSettingsRepository extends UserSettingsRepository {
  constructor(private readonly unitOfWork: PrismaUnitOfWork) {
    super();
  }

  async find(userId: number) {
    const row = await this.unitOfWork
      .client()
      .user_settings.findUnique({ where: { user_id: userId } });
    return row ? toSettings(row) : null;
  }

  async save(userId: number, changes: Partial<UserSettings>) {
    const row = await this.unitOfWork.client().user_settings.upsert({
      where: { user_id: userId },
      create: { user_id: userId, ...changes },
      update: changes,
    });
    return toSettings(row);
  }
}
