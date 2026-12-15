/**
 * Validates the environment at startup (T14, problem 8): without these the
 * app would run with an undefined JWT secret or no database.
 */
const REQUIRED = [
  "JWT_SECRET",
  "DATABASE_URL",
  // M32 (decision Q8d): encrypts the TOTP secrets
  "TWO_FACTOR_ENCRYPTION_KEY",
] as const;

/**
 * Stops the start when a required variable is missing or malformed: the
 * secrets, the two-factor key, the sign-in limit, and in production a JWT
 * secret too weak or left as in the example.
 */
export function validateEnv(
  config: Record<string, unknown>,
): Record<string, unknown> {
  for (const key of REQUIRED) {
    const value = config[key];
    if (typeof value !== "string" || value.trim() === "") {
      throw new Error(`Missing required environment variable: ${key}`);
    }
  }
  // AES-256 takes 32 bytes; `openssl rand -hex 32` writes them in hex
  if (!/^[0-9a-fA-F]{64}$/.test(String(config.TWO_FACTOR_ENCRYPTION_KEY))) {
    throw new Error(
      "TWO_FACTOR_ENCRYPTION_KEY must be 64 hex characters (openssl rand -hex 32)",
    );
  }
  // #179 (finding 1): the sign-in limit per IP address (default 20)
  const authLimit = config.AUTH_THROTTLE_LIMIT;
  if (
    authLimit !== undefined &&
    authLimit !== "" &&
    !(typeof authLimit === "string" && /^[1-9]\d*$/.test(authLimit))
  ) {
    throw new Error("AUTH_THROTTLE_LIMIT must be a whole number of at least 1");
  }
  if (config.NODE_ENV === "production") {
    const secret = String(config.JWT_SECRET);
    // the .env.example placeholder is public, so it is no secret (M9 review)
    if (secret.length < 32 || secret.includes("change-this")) {
      throw new Error(
        "JWT_SECRET must be a random value of at least 32 characters in production",
      );
    }
    if (typeof config.FRONTEND_URL !== "string" || !config.FRONTEND_URL) {
      throw new Error("Missing required environment variable: FRONTEND_URL");
    }
    // the HTTPS redirect's target (T62, review M30)
    if (
      typeof config.PUBLIC_URL !== "string" ||
      !config.PUBLIC_URL.startsWith("https://")
    ) {
      throw new Error(
        "PUBLIC_URL must be the backend's https:// address in production",
      );
    }
  }
  return config;
}
