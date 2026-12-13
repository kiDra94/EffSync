import { IsJWT } from "class-validator";

/** Body of POST /auth/verify-email (#174 SR10): the token from the mail's link. */
export class VerifyEmailDto {
  @IsJWT()
  token: string;
}
