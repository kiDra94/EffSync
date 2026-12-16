/**
 * How many proxies in front of the backend Express trusts (#173, D6). One
 * (the default) is the reverse proxy of the README; the Docker setup has two,
 * the outer proxy and the frontend's nginx. With too few, every request seems
 * to come from a proxy, and the rate limits hit all users at once.
 */
export function trustProxyHops(value: string | undefined): number {
  if (value === undefined || value.trim() === "") return 1;
  if (!/^[1-9]\d*$/.test(value.trim())) {
    throw new Error(
      `TRUST_PROXY must be the number of proxies in front of the backend (1 or more), not "${value}"`,
    );
  }
  return Number(value);
}
