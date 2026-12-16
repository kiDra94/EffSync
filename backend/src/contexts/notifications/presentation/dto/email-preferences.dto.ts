import { ApiPropertyOptional } from "@nestjs/swagger";
import { IsBoolean, IsIn, IsOptional } from "class-validator";

/** The e-mail preferences a user changes (T46). */
export class EmailPreferencesDto {
  /** A reminder mail before a deadline of the user's tasks; on by default. */
  @IsOptional()
  @IsBoolean()
  email_on_deadline?: boolean;

  /** A mail when someone mentions the user with @username. */
  @IsOptional()
  @IsBoolean()
  email_on_mention?: boolean;

  @ApiPropertyOptional({
    description:
      "#161: a mail for every new comment on the user's tasks; off by default, and replaced by the digest while it is on",
  })
  @IsOptional()
  @IsBoolean()
  email_on_comment?: boolean;

  @ApiPropertyOptional({
    description:
      "#161: one mail at 07:00 (Vienna) with the unread notifications since the last one",
  })
  @IsOptional()
  @IsBoolean()
  email_digest?: boolean;

  // #161 P3: monthly is dropped
  @ApiPropertyOptional({
    enum: ["daily", "weekly"],
    description: "#161: daily, or weekly on Mondays",
  })
  @IsOptional()
  @IsIn(["daily", "weekly"])
  digest_frequency?: "daily" | "weekly";
}
