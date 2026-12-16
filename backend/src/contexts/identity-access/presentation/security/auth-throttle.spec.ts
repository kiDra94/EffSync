import { authThrottleLimit } from "./auth-throttle";

// #179 (finding 1, D1): the sign-in routes' limit per IP address is
// configurable, 20 a minute by default, so a class behind one NAT address
// can sign in at the start of a lesson
describe("authThrottleLimit", () => {
  const before = process.env.AUTH_THROTTLE_LIMIT;
  afterEach(() => {
    if (before === undefined) delete process.env.AUTH_THROTTLE_LIMIT;
    else process.env.AUTH_THROTTLE_LIMIT = before;
  });

  it("is 20 a minute without AUTH_THROTTLE_LIMIT", () => {
    delete process.env.AUTH_THROTTLE_LIMIT;
    expect(authThrottleLimit()).toBe(20);
  });

  it("follows AUTH_THROTTLE_LIMIT", () => {
    process.env.AUTH_THROTTLE_LIMIT = "60";
    expect(authThrottleLimit()).toBe(60);
  });
});
