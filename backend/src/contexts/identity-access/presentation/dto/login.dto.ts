import { IsString, MaxLength, MinLength } from "class-validator";

/** Body of POST /api/auth/login. */
export class LoginDto {
  /** The username or the e-mail address. */
  @IsString()
  @MinLength(3, {
    message: "Benutzername oder E-Mail muss mindestens 3 Zeichen lang sein.",
  })
  @MaxLength(254, {
    message: "Benutzername oder E-Mail soll maximal 254 Zeichen lang sein.",
  })
  identifier: string;

  /**
   * The password. No length rules here, so no password another flow accepted
   * is refused.
   */
  @IsString()
  @MaxLength(128)
  password: string;
}
