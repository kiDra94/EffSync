import {
  ArgumentsHost,
  Catch,
  ConflictException,
  ExceptionFilter,
  HttpException,
  Logger,
} from "@nestjs/common";
import type { Response } from "express";
import { frontendUrl } from "../../../../shared/application/frontend-url";

/**
 * The Google callback is a browser navigation, so every failure goes back to
 * the login page with its message (#147 FE6), not to a JSON page (#152,
 * decision C3): a wrong OAuth state, a cancel at Google, a failed code
 * exchange. An account conflict (409) gets its own message, since trying
 * again won't help there (decision C4).
 */
@Catch()
export class GoogleCallbackFilter implements ExceptionFilter {
  private readonly logger = new Logger("GoogleCallback");

  catch(exception: unknown, host: ArgumentsHost): void {
    // the message only: no request, so no code or state reaches the log
    if (exception instanceof HttpException) {
      this.logger.warn(`Google-Anmeldung abgelehnt: ${exception.message}`);
    } else {
      this.logger.error("Google-Anmeldung fehlgeschlagen", exception);
    }

    // an answer already on its way can't become a redirect (OS2 review:
    // logged first, so the failure still shows)
    const res = host.switchToHttp().getResponse<Response>();
    if (res.headersSent) return;
    const error =
      exception instanceof ConflictException ? "google-account" : "google";
    res.redirect(`${frontendUrl()}/login?error=${error}`);
  }
}
