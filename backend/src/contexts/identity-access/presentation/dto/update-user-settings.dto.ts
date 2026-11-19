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
  @ApiPropertyOptional({ enum: THEMES })
  @ValidateIf(given)
  @IsIn(THEMES)
  theme?: Theme;

  @ApiPropertyOptional({ enum: LANGUAGES })
  @ValidateIf(given)
  @IsIn(LANGUAGES)
  language?: Language;

  // #147 FE16 (decision K15): the calendar's settings
  @ApiPropertyOptional()
  @ValidateIf(given)
  @IsBoolean()
  calendar_hide_completed?: boolean;

  @ApiPropertyOptional()
  @ValidateIf(given)
  @IsBoolean()
  calendar_only_mine?: boolean;

  @ApiPropertyOptional()
  @ValidateIf(given)
  @IsBoolean()
  calendar_show_lessons?: boolean;

  @ApiPropertyOptional({ minimum: 0, maximum: LATEST_DAY_START })
  @ValidateIf(given)
  @IsInt()
  @Min(0)
  @Max(LATEST_DAY_START)
  calendar_day_start?: number;
}
