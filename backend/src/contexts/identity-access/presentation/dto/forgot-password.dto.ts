import { IsEmail, MaxLength } from "class-validator";

/** Body of POST /auth/forgot-password (T52). */
export class ForgotPasswordDto {
  /**
   * The account's address. The answer is the same whether an account has it
   * or not.
   */
  @IsEmail()
  @MaxLength(255)
  email: string;
}
