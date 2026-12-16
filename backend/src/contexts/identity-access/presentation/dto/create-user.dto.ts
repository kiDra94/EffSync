import {
  IsEmail,
  IsOptional,
  IsString,
  MaxLength,
  MinLength,
} from "class-validator";

/** Body of POST /api/auth/register and of POST /api/users. */
export class CreateUserDto {
  /** The e-mail address; the account signs in once it is confirmed. */
  @IsEmail()
  email: string;

  /** 7–32 characters. */
  @IsString()
  @MinLength(7, {
    message: "Das Passwort muss mindestens 7 Zeichen lang sein.",
  })
  @MaxLength(32, { message: "Das Passwort soll maximal 32 Zeichen lang sein." })
  password: string;

  /** At least 3 characters. */
  @IsString()
  @MinLength(3, { message: "Der Vorname muss mindestens 3 Zeichen lang sein." })
  firstname: string;

  /** At least 3 characters. */
  @IsString()
  @MinLength(3, {
    message: "Der Nachname muss mindestens 3 Zeichen lang sein.",
  })
  lastname: string;

  /** 7–32 characters, unique; others see it in the app. */
  @IsString()
  @MinLength(7, {
    message: "Der Username muss mindestens 7 Zeichen lang sein.",
  })
  @MaxLength(32, { message: "Der Username soll maximal 32 Zeichen lang sein." })
  username: string;
}
