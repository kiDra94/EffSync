import { INestApplication } from "@nestjs/common";
import { Test, TestingModule } from "@nestjs/testing";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import request from "supertest";
import { App } from "supertest/types";
import { AppModule } from "../src/app.module";
import { PrismaService } from "../src/shared/infrastructure/prisma/prisma.service";
import { createTestApp } from "./setup/create-test-app";

// #174 SR4 (SECURITY_REVIEW.md Vuln 3): an upload's type comes from its
// extension and content, never from the client, and a download is never
// HTML or SVG, so a submission can't run script in a teacher's browser.
// At most five uploads: the route allows five per minute.
const MIGRATION = join(
  __dirname,
  "../prisma/migrations/20261213100000_document_mime_from_extension/migration.sql",
);
const PNG = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==",
  "base64",
);
const SCRIPT = "<script>fetch('/api/auth/refresh',{method:'POST'})</script>";

describe("Security: upload and download types (e2e)", () => {
  let app: INestApplication<App>;
  let prisma: PrismaService;
  let student: string;
  let teacher: string;

  const login = async (identifier: string) =>
    (
      (
        await request(app.getHttpServer())
          .post("/api/auth/login")
          .send({ identifier, password: "password123" })
          .expect(201)
      ).body as { token: string }
    ).token;
  const upload = (
    filename: string,
    contentType: string,
    content: Buffer | string,
  ) =>
    request(app.getHttpServer())
      .post("/api/documents/upload")
      .set("Authorization", `Bearer ${student}`)
      .attach("file", Buffer.from(content), { filename, contentType });
  const download = (documentId: number) =>
    request(app.getHttpServer())
      .get(`/api/documents/${documentId}/download`)
      .set("Authorization", `Bearer ${teacher}`)
      .buffer(true)
      .parse((res, done) => {
        res.on("data", () => undefined);
        res.on("end", () => done(null, null));
      })
      .expect(200);
  const legacyRow = async (name: string, mime_type: string) => {
    const owner = await prisma.users.findUniqueOrThrow({
      where: { username: "ffuchs" },
    });
    return prisma.documents.create({
      data: {
        name,
        mime_type,
        file_blob: new Uint8Array(Buffer.from(SCRIPT)),
        file_size: SCRIPT.length,
        added_by: owner.user_id,
      },
    });
  };

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();
    app = await createTestApp(moduleFixture);
    prisma = app.get(PrismaService);
    student = await login("ffuchs");
    teacher = await login("alehrerin");
  });

  afterAll(async () => {
    await app.close();
  });

  it("stores a .txt sent as text/html as plain text and downloads it as such", async () => {
    const res = await upload("abgabe.txt", "text/html", SCRIPT).expect(201);
    const document = res.body as { document_id: number; mime_type: string };
    expect(document.mime_type).toBe("text/plain");

    const file = await download(document.document_id);
    expect(file.headers["content-type"]).toBe("text/plain; charset=utf-8");
    expect(file.headers["content-security-policy"]).toBe("sandbox");
    expect(file.headers["x-content-type-options"]).toBe("nosniff");
    expect(file.headers["content-disposition"]).toMatch(/^attachment;/);
  });

  it("refuses an SVG named .png", async () => {
    await upload(
      "bild.png",
      "image/svg+xml",
      '<svg xmlns="http://www.w3.org/2000/svg" onload="alert(1)"/>',
    ).expect(400);
  });

  it("refuses a .pdf that isn't a PDF", async () => {
    await upload("abgabe.pdf", "application/pdf", SCRIPT).expect(400);
  });

  it("keeps a real image's type", async () => {
    const res = await upload("bild.png", "image/png", PNG).expect(201);
    const document = res.body as { document_id: number; mime_type: string };
    expect(document.mime_type).toBe("image/png");

    const file = await download(document.document_id);
    expect(file.headers["content-type"]).toBe("image/png");
  });

  it("takes a Word file's type from its extension, not the client", async () => {
    const res = await upload("abgabe.docx", "text/html", SCRIPT).expect(201);
    expect((res.body as { mime_type: string }).mime_type).toBe(
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    );
  });

  it.each([
    ["alt.txt", "text/html", "application/octet-stream"],
    ["alt.md", "text/markdown", "text/plain; charset=utf-8"],
    ["alt.png", "image/svg+xml", "application/octet-stream"],
    ["alt.html", "text/html", "application/octet-stream"],
    ["alt.xml", "application/xhtml+xml", "application/octet-stream"],
  ])(
    "downloads an older %s stored as %s as %s",
    async (name, stored, expected) => {
      const document = await legacyRow(name, stored);
      const file = await download(document.document_id);
      expect(file.headers["content-type"]).toBe(expected);
      expect(file.headers["content-security-policy"]).toBe("sandbox");
    },
  );

  it("the migration sets every stored type from the file's extension", async () => {
    const rows: { document_id: number }[] = [];
    for (const [name, mime] of [
      ["m.txt", "text/html"],
      ["m.MD", "text/html"],
      ["m.png", "image/svg+xml"],
      ["m.pdf", "application/pdf"],
      ["m.docx", "text/html"],
      ["m.html", "text/html"],
      ["ohne-endung", "image/svg+xml"],
    ]) {
      rows.push(await legacyRow(name, mime)); // in order: compared by id
    }

    const statements = readFileSync(MIGRATION, "utf8")
      .replace(/--.*$/gm, "")
      .split(";")
      .map((statement) => statement.trim())
      .filter(Boolean);
    for (const statement of statements) {
      await prisma.$executeRawUnsafe(statement);
    }

    const after = await prisma.documents.findMany({
      where: { document_id: { in: rows.map((r) => r.document_id) } },
      select: { name: true, mime_type: true },
      orderBy: { document_id: "asc" },
    });
    expect(after).toEqual([
      { name: "m.txt", mime_type: "text/plain" },
      { name: "m.MD", mime_type: "text/markdown" },
      { name: "m.png", mime_type: "image/png" },
      { name: "m.pdf", mime_type: "application/pdf" },
      {
        name: "m.docx",
        mime_type:
          "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      },
      { name: "m.html", mime_type: "application/octet-stream" },
      { name: "ohne-endung", mime_type: "application/octet-stream" },
    ]);
  });
});
