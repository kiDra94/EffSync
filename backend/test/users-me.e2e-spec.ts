import { INestApplication } from "@nestjs/common";
import { Test, TestingModule } from "@nestjs/testing";
import request from "supertest";
import { App } from "supertest/types";
import { AppModule } from "../src/app.module";
import { createTestApp } from "./setup/create-test-app";

// #147 FE16 (decisions K13, K17): users change their own first and last name;
// username, e-mail and role stay with the administration (decision Q17)
describe("PATCH /users/me (e2e)", () => {
  let app: INestApplication<App>;
  let felix: string;
  const as = (token: string) => ({ Authorization: `Bearer ${token}` });
  const patchMe = (body: object) =>
    request(app.getHttpServer())
      .patch("/api/users/me")
      .set(as(felix))
      .send(body);

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();
    app = await createTestApp(moduleFixture);
    felix = (
      (
        await request(app.getHttpServer())
          .post("/api/auth/login")
          .send({ identifier: "ffuchs", password: "password123" })
          .expect(201)
      ).body as { token: string }
    ).token;
  });

  afterAll(async () => {
    await app.close();
  });

  it("changes the own names and answers without the password", async () => {
    const answer = (
      await patchMe({
        firstname: "Felix-Maria",
        lastname: "Fuchsberger",
      }).expect(200)
    ).body as Record<string, unknown>;
    expect(answer).toMatchObject({
      firstname: "Felix-Maria",
      lastname: "Fuchsberger",
    });
    expect(answer).not.toHaveProperty("password_hash");
  });

  // K17: an unconfirmed e-mail change could claim a future user's address
  // (Google sign-in links by e-mail) or take over an account via the reset mail
  it("refuses the e-mail, the username, the role, null and too short names", async () => {
    await patchMe({ email: "felix.neu@student.htl.at" }).expect(400);
    await patchMe({ username: "felix.neu1" }).expect(400);
    await patchMe({ role: "Admin" }).expect(400);
    await patchMe({ firstname: "Fe" }).expect(400);
    await patchMe({ firstname: null }).expect(400);
    await patchMe({ lastname: null }).expect(400);
  });

  it("still lets only admins change other users", async () => {
    await request(app.getHttpServer())
      .patch("/api/users/2")
      .set(as(felix))
      .send({ firstname: "Hacker" })
      .expect(403);
  });
});
