import { ApiPropertyOptional } from "@nestjs/swagger";
import { IsBoolean, IsIn, IsInt, Max, Min, ValidateIf } from "class-validator";
import {
  LANGUAGES,
  LATEST_DAY_START,
  THEMES,
  type Language,
  type Theme,
} from "../../domain/user-settings";

// a field may be left out, but null is no theme and no language (400, not a
// database error), so ValidateIf instead of IsOptional, which also skips null
const given = (_: object, value: unknown) => value !== undefined;

/** PATCH /users/me/settings (T68, decision Q8f, M25; language: #147 FE4, decision L2). */
export class UpdateUserSettingsDto {
  /** The look: light, dark, or as the device is set. */
  @ApiPropertyOptional({ enum: THEMES })
  @ValidateIf(given)
  @IsIn(THEMES)
  theme?: Theme;

  /** The language of the app and of the mails. */
  @ApiPropertyOptional({ enum: LANGUAGES })
  @ValidateIf(given)
  @IsIn(LANGUAGES)
  language?: Language;

  /** The calendar leaves out completed tasks. */
  @ApiPropertyOptional()
  @ValidateIf(given)
  @IsBoolean()
  calendar_hide_completed?: boolean;

  /** The calendar shows only the user's own tasks. */
  @ApiPropertyOptional()
  @ValidateIf(given)
  @IsBoolean()
  calendar_only_mine?: boolean;

  /** The calendar shows the timetable's lessons. */
  @ApiPropertyOptional()
  @ValidateIf(given)
  @IsBoolean()
  calendar_show_lessons?: boolean;

  /** The hour the calendar's day view starts at, 0–12. */
  @ApiPropertyOptional({ minimum: 0, maximum: LATEST_DAY_START })
  @ValidateIf(given)
  @IsInt()
  @Min(0)
  @Max(LATEST_DAY_START)
  calendar_day_start?: number;
}
