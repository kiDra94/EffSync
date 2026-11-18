import { ApiPropertyOptional } from "@nestjs/swagger";
import { IsIn, ValidateIf } from "class-validator";
import {
  LANGUAGES,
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
}
