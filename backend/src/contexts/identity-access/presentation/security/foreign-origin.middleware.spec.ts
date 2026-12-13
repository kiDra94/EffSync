import { ForbiddenException } from "@nestjs/common";
import { ForeignOriginMiddleware } from "./foreign-origin.middleware";

// #174 SR12 (L9): another site's login ends here, before guards and throttle
describe("ForeignOriginMiddleware", () => {
  const middleware = new ForeignOriginMiddleware();
  const run = (headers: Record<string, string>) => {
    const next = jest.fn();
    middleware.use({ headers } as never, {} as never, next);
    return next;
  };

  beforeEach(() => {
    process.env.FRONTEND_URL = "http://localhost:5173";
  });

  it("refuses another origin and a cross-site request without one", () => {
    expect(() => run({ origin: "https://evil.example" })).toThrow(
      ForbiddenException,
    );
    expect(() => run({ "sec-fetch-site": "cross-site" })).toThrow(
      ForbiddenException,
    );
  });

  it("lets the frontend and a request without browser headers through", () => {
    expect(run({ origin: "http://localhost:5173" })).toHaveBeenCalled();
    expect(run({})).toHaveBeenCalled();
  });
});
