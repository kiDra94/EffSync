import { ApiPropertyOptional } from "@nestjs/swagger";
import { IsString, MinLength, ValidateIf } from "class-validator";

// a field may be left out, but null is no name (400, not a database error),
// so ValidateIf instead of IsOptional, which also skips null
const given = (_: object, value: unknown) => value !== undefined;

/**
 * PATCH /users/me (#147 FE16, decisions K13, K17): the own first and last
 * name, with CreateUserDto's rules. The e-mail, the username and the roles
 * stay with the administration; the ValidationPipe refuses other fields
 * (forbidNonWhitelisted).
 */
export class UpdateOwnProfileDto {
  /** The new first name, at least 3 characters; left out, it stays. */
  @ApiPropertyOptional({ minLength: 3 })
  @ValidateIf(given)
  @IsString()
  @MinLength(3, { message: "Der Vorname muss mindestens 3 Zeichen lang sein." })
  firstname?: string;

  /** The new last name, at least 3 characters; left out, it stays. */
  @ApiPropertyOptional({ minLength: 3 })
  @ValidateIf(given)
  @IsString()
  @MinLength(3, {
    message: "Der Nachname muss mindestens 3 Zeichen lang sein.",
  })
  lastname?: string;
}
