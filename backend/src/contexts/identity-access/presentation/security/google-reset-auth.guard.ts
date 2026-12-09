import { Injectable } from "@nestjs/common";
import { GoogleAuthGuard } from "./google-auth.guard";
import type { OAuthMode } from "./oauth-state";

/** Starts the Google sign-in for a new password (review M32); the mode travels in the state cookie (#152). */
@Injectable()
export class GoogleResetAuthGuard extends GoogleAuthGuard {
  protected readonly mode: OAuthMode = "reset";
}
