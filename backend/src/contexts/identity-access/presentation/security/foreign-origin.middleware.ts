import { Injectable, NestMiddleware } from "@nestjs/common";
import type { NextFunction, Request, Response } from "express";
import { rejectForeignOrigin } from "./refresh-cookie";

/**
 * Login CSRF (decision C6), #174 SR12 (L9): a login from another site is
 * refused as middleware, before every guard. In the handler it came after
 * LocalAuthGuard and the global throttler, so a foreign page could run
 * bcrypt and use up the login throttle of the victim's address with the
 * victim's own browser.
 */
@Injectable()
export class ForeignOriginMiddleware implements NestMiddleware {
  use(req: Request, _res: Response, next: NextFunction) {
    rejectForeignOrigin(req);
    next();
  }
}
