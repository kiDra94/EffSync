import { IsNotEmpty, IsOptional, IsString, MaxLength } from "class-validator";

/**
 * Body of POST /auth/refresh and POST /auth/logout (T51, T123). Optional
 * since #149: the browser sends the token as the httpOnly cookie instead.
 */
export class RefreshTokenDto {
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @MaxLength(128)
  refreshToken?: string;
}
