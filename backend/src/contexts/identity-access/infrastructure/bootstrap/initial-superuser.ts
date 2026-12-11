/** The first Superuser of a production database (#173, DOCKER_GOALS.md D4). */
export interface InitialSuperuser {
  username: string;
  email: string;
  password: string;
  firstname: string;
  lastname: string;
}

const REQUIRED = [
  "INITIAL_SUPERUSER_USERNAME",
  "INITIAL_SUPERUSER_EMAIL",
  "INITIAL_SUPERUSER_PASSWORD",
] as const;

// the placeholder in .env.prod.example: public, so no password
const EXAMPLE_PASSWORD = "change-me-on-first-start";

/**
 * Reads INITIAL_SUPERUSER_* from the environment: null when none is set, the
 * account when all three are; anything in between, or a value the app itself
 * would refuse (CreateUserDto: username and password 7–32 characters), throws,
 * so a typo stops the start instead of leaving the system without an admin.
 */
export function readInitialSuperuser(
  env: Record<string, string | undefined>,
): InitialSuperuser | null {
  const value = (key: string) => env[key]?.trim() ?? "";
  const missing = REQUIRED.filter((key) => !value(key));
  if (missing.length === REQUIRED.length) return null;
  if (missing.length) {
    throw new Error(
      `Set all of INITIAL_SUPERUSER_USERNAME, _EMAIL and _PASSWORD or none; missing: ${missing.join(", ")}`,
    );
  }

  const username = value("INITIAL_SUPERUSER_USERNAME");
  const email = value("INITIAL_SUPERUSER_EMAIL");
  const password = env.INITIAL_SUPERUSER_PASSWORD ?? "";
  if (username.length < 7 || username.length > 32) {
    throw new Error("INITIAL_SUPERUSER_USERNAME must have 7 to 32 characters");
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new Error("INITIAL_SUPERUSER_EMAIL must be an e-mail address");
  }
  if (password.length < 7 || password.length > 32) {
    throw new Error("INITIAL_SUPERUSER_PASSWORD must have 7 to 32 characters");
  }
  if (password === EXAMPLE_PASSWORD) {
    throw new Error(
      "INITIAL_SUPERUSER_PASSWORD is the example from .env.prod.example; choose your own",
    );
  }
  return {
    username,
    email,
    password,
    firstname: value("INITIAL_SUPERUSER_FIRSTNAME") || "EffSync",
    lastname: value("INITIAL_SUPERUSER_LASTNAME") || "Superuser",
  };
}
