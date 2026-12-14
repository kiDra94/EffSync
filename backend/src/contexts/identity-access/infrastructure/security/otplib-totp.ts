import { Injectable } from "@nestjs/common";
import { generateSecret, generateURI, verifySync } from "otplib";
import { toDataURL } from "qrcode";
import { Totp } from "../../application/ports/totp";

const ISSUER = "EffSync";
const DIGITS = 6;
const STEP_SECONDS = 30;

/** TOTP with otplib (RFC 6238; Google Authenticator and others, FA-06). */
@Injectable()
export class OtplibTotp extends Totp {
  generateSecret(): string {
    // 20 bytes, the 160 bits RFC 4226 recommends
    return generateSecret({ length: 20 });
  }

  async provisioning(secret: string, accountName: string) {
    // 6 digits, 30-second steps and SHA-1 are the defaults of the key URI
    // format, so otplib 13 leaves them out of the URL
    const otpauthUrl = generateURI({
      issuer: ISSUER,
      label: accountName,
      secret,
      digits: DIGITS,
      period: STEP_SECONDS,
    });
    return { otpauthUrl, qrCode: await toDataURL(otpauthUrl) };
  }

  matchStep(code: string, secret: string, now: Date): number | null {
    if (!/^\d{6}$/.test(code)) return null;
    const epoch = Math.floor(now.getTime() / 1000);
    // one step of clock drift either way: 30 s before and after now
    const result = verifySync({
      secret,
      token: code,
      digits: DIGITS,
      period: STEP_SECONDS,
      epoch,
      epochTolerance: STEP_SECONDS,
    });
    return result.valid
      ? Math.floor(epoch / STEP_SECONDS) + result.delta
      : null;
  }
}
