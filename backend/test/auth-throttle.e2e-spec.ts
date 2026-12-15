import { Test, TestingModule } from "@nestjs/testing";
import { INestApplication } from "@nestjs/common";
import request from "supertest";
import { App } from "supertest/types";
import { AppModule } from "../src/app.module";
import { RegistrationService } from "../src/contexts/identity-access/application/registration.service";
import { createTestApp } from "./setup/create-test-app";

// #179 (finding 1, D1): the limit per IP address of the sign-in routes comes
// from AUTH_THROTTLE_LIMIT (default 20); this test sets it to 4
describe("AuthController Throttling (e2e)", () => {
  let app: INestApplication<App>;
  const before = process.env.AUTH_THROTTLE_LIMIT;

  // register is mocked: this test is about the throttler, not about creating users
  const registrationMock = { register: () => Promise.resolve() };

  beforeAll(async () => {
    process.env.AUTH_THROTTLE_LIMIT = "4";
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    })
      .overrideProvider(RegistrationService)
      .useValue(registrationMock)
      .compile();

    app = await createTestApp(moduleFixture);
  });

  afterAll(async () => {
    await app.close();
    if (before === undefined) delete process.env.AUTH_THROTTLE_LIMIT;
    else process.env.AUTH_THROTTLE_LIMIT = before;
  });

  it("Sanity Check: should return 200 on GET /api", async () => {
    await request(app.getHttpServer()).get("/api").expect(200);
  });

  it("allows AUTH_THROTTLE_LIMIT requests and blocks the next one", async () => {
    // a body that passes the production ValidationPipe (CreateUserDto)
    const dto = {
      email: "test@example.com",
      password: "secretpassword",
      firstname: "Test",
      lastname: "User",
      username: "throttle_user",
    };

    for (let attempt = 0; attempt < 4; attempt++) {
      await request(app.getHttpServer())
        .post("/api/auth/register")
        .send(dto)
        .expect(202); // #174 SR10
    }

    // the 5th request within the window is blocked by the throttler (HTTP 429)
    const response = await request(app.getHttpServer())
      .post("/api/auth/register")
      .send(dto)
      .expect(429);

    expect((response.body as { message: string }).message).toMatch(
      /ThrottlerException/,
    );
  });
});
