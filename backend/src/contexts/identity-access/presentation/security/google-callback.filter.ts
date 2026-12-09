import { ArgumentsHost, Catch, ExceptionFilter } from "@nestjs/common";
import type { Response } from "express";
import { frontendUrl } from "../../../../shared/application/frontend-url";
import { OAuthStateError } from "./oauth-state";

/**
 * The Google callback is a browser navigation, so a refused state goes back
 * to the login page with its message (#147 FE6), not to a JSON page (#152).
 */
@Catch(OAuthStateError)
export class GoogleCallbackFilter implements ExceptionFilter {
  catch(_error: OAuthStateError, host: ArgumentsHost): void {
    host
      .switchToHttp()
      .getResponse<Response>()
      .redirect(`${frontendUrl()}/login?error=google`);
  }
}
