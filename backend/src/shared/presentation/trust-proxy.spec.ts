import { trustProxyHops } from "./trust-proxy";

// #173 DK1 (D6): behind the outer proxy and nginx, Express must trust two
// hops to see the client's address (rate limits per client, not per proxy)
describe("trustProxyHops", () => {
  it("trusts one proxy by default", () => {
    expect(trustProxyHops(undefined)).toBe(1);
    expect(trustProxyHops("")).toBe(1);
  });

  it("takes the number of hops", () => {
    expect(trustProxyHops("2")).toBe(2);
  });

  it.each(["0", "-1", "two", "1.5", "true"])("refuses %s", (value) => {
    expect(() => trustProxyHops(value)).toThrow("TRUST_PROXY");
  });
});
