import {
  ArgumentsHost,
  ConflictException,
  Logger,
  UnauthorizedException,
} from "@nestjs/common";
import { GoogleCallbackFilter } from "./google-callback.filter";
import { OAuthStateError } from "./oauth-state";

// #152 OS2 (decisions C3, C4): the callback is a browser navigation, so every
// failure goes back to the login page instead of a JSON page
describe("GoogleCallbackFilter", () => {
  const filter = new GoogleCallbackFilter();
  let warn: jest.SpyInstance;
  let error: jest.SpyInstance;

  beforeEach(() => {
    process.env.FRONTEND_URL = "http://localhost:5173";
    warn = jest.spyOn(Logger.prototype, "warn").mockImplementation(() => {});
    error = jest.spyOn(Logger.prototype, "error").mockImplementation(() => {});
  });
  afterEach(() => jest.restoreAllMocks());

  const host = (headersSent = false) => {
    const res = { redirect: jest.fn(), headersSent };
    const context = {
      switchToHttp: () => ({ getResponse: () => res }),
    } as unknown as ArgumentsHost;
    return { res, context };
  };

  it.each([
    ["a wrong state", new OAuthStateError()],
    ["a cancel at Google (passport fail)", new UnauthorizedException()],
    ["a failed code exchange", new Error("TokenError: Bad Request")],
  ])("sends %s to /login?error=google", (_, exception) => {
    const { res, context } = host();
    filter.catch(exception, context);
    expect(res.redirect).toHaveBeenCalledWith(
      "http://localhost:5173/login?error=google",
    );
  });

  it("sends an account conflict to its own message (C4)", () => {
    const { res, context } = host();
    filter.catch(
      new ConflictException(
        "Diese E-Mail-Adresse gehört bereits zu einem Konto",
      ),
      context,
    );
    expect(res.redirect).toHaveBeenCalledWith(
      "http://localhost:5173/login?error=google-account",
    );
  });

  it("logs an expected failure as a warning and an unexpected one as an error", () => {
    filter.catch(new UnauthorizedException(), host().context);
    expect(warn).toHaveBeenCalled();
    expect(error).not.toHaveBeenCalled();

    filter.catch(new Error("TokenError"), host().context);
    expect(error).toHaveBeenCalled();
  });

  it("leaves an answer alone that was already sent, but logs the failure", () => {
    const { res, context } = host(true);
    filter.catch(new Error("late"), context);
    expect(res.redirect).not.toHaveBeenCalled();
    expect(error).toHaveBeenCalled();
  });
});
