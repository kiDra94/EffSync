import { INestApplication } from "@nestjs/common";
import { Test, TestingModule } from "@nestjs/testing";
import request from "supertest";
import { App } from "supertest/types";
import { AppModule } from "../src/app.module";
import { createTestApp } from "./setup/create-test-app";

// #174 SR12 (SECURITY_REVIEW.md L9, L11)
describe("Security: the login's origin check and Swagger (e2e)", () => {
  const appWith = async (env: Record<string, string | undefined>) => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();
    // the HTTP setup reads the environment; the module keeps the test config
    const saved = Object.fromEntries(
      Object.keys(env).map((key) => [key, process.env[key]]),
    );
    const apply = (values: Record<string, string | undefined>) => {
      for (const [key, value] of Object.entries(values)) {
        if (value === undefined) delete process.env[key];
        else process.env[key] = value;
      }
    };
    apply(env);
    try {
      return await createTestApp(moduleFixture);
    } finally {
      apply(saved);
    }
  };

  // L9: the check ran after LocalAuthGuard and behind the throttler, so a
  // foreign site could run bcrypt and use up the login throttle of the
  // victim's address with the victim's browser
  describe("a login from another site", () => {
    let app: INestApplication<App>;
    const login = (password: string) =>
      request(app.getHttpServer())
        .post("/api/auth/login")
        .send({ identifier: "ffuchs", password });

    beforeAll(async () => {
      app = await appWith({});
    });

    afterAll(async () => {
      await app.close();
    });

    it("is refused before the password and the throttle", async () => {
      // more than the 3 logins a minute the throttle allows
      for (let attempt = 0; attempt < 4; attempt++) {
        await login("falsch").set("Origin", "https://evil.example").expect(403);
      }
      // a top-level form post sends no Origin in some browsers, but marks
      // itself cross-site
      await login("falsch").set("Sec-Fetch-Site", "cross-site").expect(403);

      // the throttle is untouched: the real frontend still signs in
      await login("password123")
        .set("Origin", "http://localhost:5173")
        .expect(201);
    });
  });

  // L11: Swagger UI documents the API; in production only on purpose
  describe("Swagger UI", () => {
    const docs = async (app: INestApplication<App>) =>
      (
        await request(app.getHttpServer())
          .get("/api")
          .set("X-Forwarded-Proto", "https")
      ).status;
    const production = {
      NODE_ENV: "production",
      PUBLIC_URL: "https://effsync.example",
      TRUST_PROXY: "1",
    };

    it("is off in production", async () => {
      const app = await appWith({ ...production, ENABLE_SWAGGER: undefined });
      try {
        expect(await docs(app)).toBe(404);
      } finally {
        await app.close();
      }
    });

    it("is on in production with ENABLE_SWAGGER=true, and outside production", async () => {
      const enabled = await appWith({ ...production, ENABLE_SWAGGER: "true" });
      const test = await appWith({});
      try {
        expect(await docs(enabled)).toBe(200);
        expect(await docs(test)).toBe(200);
      } finally {
        await enabled.close();
        await test.close();
      }
    });
  });
});
