import { readInitialSuperuser } from "./initial-superuser";

// #173 DK1 (D4): the first Superuser of a production database comes from
// INITIAL_SUPERUSER_*; all three or none, with the app's own input rules
describe("readInitialSuperuser", () => {
  const complete = {
    INITIAL_SUPERUSER_USERNAME: "schuladmin",
    INITIAL_SUPERUSER_EMAIL: "admin@schule.example",
    INITIAL_SUPERUSER_PASSWORD: "ein-langes-passwort",
  };

  it("returns nothing when none is set", () => {
    expect(readInitialSuperuser({})).toBeNull();
  });

  it("reads the account, with a default name", () => {
    expect(readInitialSuperuser(complete)).toEqual({
      username: "schuladmin",
      email: "admin@schule.example",
      password: "ein-langes-passwort",
      firstname: "EffSync",
      lastname: "Superuser",
    });
  });

  it("takes the name when it is given", () => {
    expect(
      readInitialSuperuser({
        ...complete,
        INITIAL_SUPERUSER_FIRSTNAME: "Maria",
        INITIAL_SUPERUSER_LASTNAME: "Huber",
      }),
    ).toMatchObject({ firstname: "Maria", lastname: "Huber" });
  });

  it.each([
    "INITIAL_SUPERUSER_USERNAME",
    "INITIAL_SUPERUSER_EMAIL",
    "INITIAL_SUPERUSER_PASSWORD",
  ])("refuses a partial account without %s", (key) => {
    expect(() => readInitialSuperuser({ ...complete, [key]: "" })).toThrow(key);
  });

  it.each([
    ["a password under 7 characters", { INITIAL_SUPERUSER_PASSWORD: "kurz" }],
    [
      "a password over 32 characters",
      { INITIAL_SUPERUSER_PASSWORD: "x".repeat(33) },
    ],
    // the placeholder of .env.prod.example is public
    [
      "the example password",
      { INITIAL_SUPERUSER_PASSWORD: "change-me-on-first-start" },
    ],
    ["an e-mail without @", { INITIAL_SUPERUSER_EMAIL: "admin" }],
    ["a username under 7 characters", { INITIAL_SUPERUSER_USERNAME: "admin" }],
  ])("refuses %s", (_, change) => {
    expect(() => readInitialSuperuser({ ...complete, ...change })).toThrow();
  });
});
