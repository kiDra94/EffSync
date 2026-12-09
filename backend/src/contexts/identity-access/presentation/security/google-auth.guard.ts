import { CanActivate, ExecutionContext, Injectable } from "@nestjs/common";
import { AuthGuard } from "@nestjs/passport";
import type { Request, Response } from "express";
import { OAuthMode, startOAuthState, takeOAuthState } from "./oauth-state";

/** A callback request after GoogleStateGuard: the mode its start asked for. */
export type GoogleCallbackRequest = Request & { oauthMode: OAuthMode };

/**
 * Starts the Google sign-in with a fresh OAuth state (#152, decision C1).
 * Only for the start routes: on the callback it would replace the state.
 */
@Injectable()
export class GoogleAuthGuard extends AuthGuard("google") {
  protected readonly mode: OAuthMode = "signin";

  getAuthenticateOptions(context: ExecutionContext) {
    const res = context.switchToHttp().getResponse<Response>();
    return { state: startOAuthState(res, this.mode) };
  }
}

/** The Google callback's code exchange (passport), after GoogleStateGuard. */
@Injectable()
export class GoogleCallbackGuard extends AuthGuard("google") {}

/**
 * Checks the callback's OAuth state before the code is exchanged (#152,
 * decision C2), and puts the start's mode on the request. Its own guard, so
 * a wrong state never reaches Google, and tests that replace the code
 * exchange still run the check.
 */
@Injectable()
export class GoogleStateGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const http = context.switchToHttp();
    const req = http.getRequest<GoogleCallbackRequest>();
    req.oauthMode = takeOAuthState(req, http.getResponse<Response>());
    return true;
  }
}
