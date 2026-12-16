import { INestApplication } from "@nestjs/common";
import { Test, TestingModule } from "@nestjs/testing";
import request from "supertest";
import { App } from "supertest/types";
import { AppModule } from "../src/app.module";
import { SessionService } from "../src/contexts/identity-access/application/session.service";
import { PrismaService } from "../src/shared/infrastructure/prisma/prisma.service";
import { createTestApp } from "./setup/create-test-app";

// #174 SR9 (SECURITY_REVIEW.md L1, L2)
describe("Security: Admin and Superuser, the role of a token (e2e)", () => {
  let app: INestApplication<App>;
  let prisma: PrismaService;
  let admin: string;
  const SUPERUSER = 1;
  const TEACHER = 3; // pschmidt
  const roleId = async (name: string) =>
    (await prisma.roles.findFirstOrThrow({ where: { name } })).role_id;
  const tokenOf = async (userId: number) =>
    (await app.get(SessionService).signIn(userId)).access.token;
  const as = (token: string) => ({
    get: (url: string) =>
      request(app.getHttpServer())
        .get(url)
        .set("Authorization", `Bearer ${token}`),
    post: (url: string) =>
      request(app.getHttpServer())
        .post(url)
        .set("Authorization", `Bearer ${token}`),
    delete: (url: string) =>
      request(app.getHttpServer())
        .delete(url)
        .set("Authorization", `Bearer ${token}`),
  });

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();
    app = await createTestApp(moduleFixture);
    prisma = app.get(PrismaService);
    const { user_id } = await prisma.users.create({
      data: {
        firstname: "Adam",
        lastname: "Admin",
        username: "aadminsr9",
        email: "adam.admin.sr9@htl.at",
        user_roles: { create: { role_id: await roleId("Admin") } },
      },
    });
    admin = await tokenOf(user_id);
  });

  // the database is reset once per run: leave the seed's accounts as they
  // were (later files sign in as the Superuser and as pschmidt)
  afterAll(async () => {
    await prisma.user_two_factor.deleteMany({
      where: { user_id: { in: [SUPERUSER, TEACHER] } },
    });
    await prisma.user_permissions.deleteMany({
      where: { user_id: { in: [SUPERUSER, TEACHER] } },
    });
    await prisma.user_roles.deleteMany({
      where: {
        user_id: SUPERUSER,
        role_id: { not: await roleId("Superuser") },
      },
    });
    await prisma.user_roles.upsert({
      where: {
        user_id_role_id: { user_id: TEACHER, role_id: await roleId("Teacher") },
      },
      create: { user_id: TEACHER, role_id: await roleId("Teacher") },
      update: {},
    });
    await prisma.documents.deleteMany({ where: { name: "sr9.txt" } });
    await app.close();
  });

  // L1: only a Superuser changes a Superuser's account (review M35); an
  // Admin who resets the 2FA signs in with the password alone
  describe("an Admin and the Superuser's account", () => {
    it("can't reset the Superuser's 2FA", async () => {
      await prisma.user_two_factor.create({
        data: {
          user_id: SUPERUSER,
          secret_encrypted: "the Superuser's secret",
          enabled_at: new Date(),
        },
      });

      await as(admin).delete(`/api/users/${SUPERUSER}/two-factor`).expect(403);

      expect(
        await prisma.user_two_factor.findUnique({
          where: { user_id: SUPERUSER },
        }),
      ).not.toBeNull();
    });

    it("can't change the Superuser's direct permissions", async () => {
      const [granted, other] = await prisma.permissions.findMany({
        orderBy: { permission_id: "asc" },
        take: 2,
      });
      await prisma.user_permissions.create({
        data: { user_id: SUPERUSER, permission_id: granted.permission_id },
      });

      await as(admin)
        .post(`/api/users/${SUPERUSER}/permissions`)
        .send({ permission_id: other.permission_id })
        .expect(403);
      await as(admin)
        .delete(`/api/users/${SUPERUSER}/permissions/${granted.permission_id}`)
        .expect(403);

      const left = await prisma.user_permissions.findMany({
        where: { user_id: SUPERUSER },
        select: { permission_id: true },
      });
      expect(left).toEqual([{ permission_id: granted.permission_id }]);
    });

    it("can't add roles to the Superuser or take them away", async () => {
      const teacherRole = await roleId("Teacher");
      await prisma.user_roles.create({
        data: { user_id: SUPERUSER, role_id: teacherRole },
      });

      await as(admin)
        .post(`/api/users/${SUPERUSER}/roles`)
        .send({ role_id: await roleId("Student") })
        .expect(403);
      await as(admin)
        .delete(`/api/users/${SUPERUSER}/roles/${teacherRole}`)
        .expect(403);

      const roles = await prisma.user_roles.findMany({
        where: { user_id: SUPERUSER },
        select: { role_id: true },
        orderBy: { role_id: "asc" },
      });
      expect(roles).toEqual([
        { role_id: await roleId("Superuser") },
        { role_id: teacherRole },
      ]);
    });

    it("still manages a teacher's account", async () => {
      await prisma.user_two_factor.create({
        data: {
          user_id: TEACHER,
          secret_encrypted: "the teacher's secret",
          enabled_at: new Date(),
        },
      });
      await as(admin).delete(`/api/users/${TEACHER}/two-factor`).expect(204);
      const [permission] = await prisma.permissions.findMany({ take: 1 });
      await as(admin)
        .post(`/api/users/${TEACHER}/permissions`)
        .send({ permission_id: permission.permission_id })
        .expect(201);
      await as(admin)
        .delete(`/api/users/${TEACHER}/permissions/${permission.permission_id}`)
        .expect(200);
    });
  });

  // L2: the role comes from the database on every request, so a demotion
  // counts at once and not when the token runs out
  it("takes a demoted teacher's staff rights at once", async () => {
    const teacher = await tokenOf(TEACHER);
    // a student's file without a task: a teacher reads it, a student doesn't
    const { document_id } = await prisma.documents.create({
      data: { name: "sr9.txt", added_by: 4, file_size: 1 },
    });
    await as(teacher).get(`/api/documents/${document_id}`).expect(200);

    // the role is taken away, a direct grant keeps the dashboard open (the
    // route's permission comes from the database); the token still says
    // "teacher"
    await prisma.user_roles.deleteMany({
      where: { user_id: TEACHER, role_id: await roleId("Teacher") },
    });
    const dashboard = await prisma.permissions.findFirstOrThrow({
      where: { name: "view_dashboard" },
    });
    await prisma.user_permissions.create({
      data: { user_id: TEACHER, permission_id: dashboard.permission_id },
    });

    await as(teacher).get(`/api/documents/${document_id}`).expect(403);
  });
});
