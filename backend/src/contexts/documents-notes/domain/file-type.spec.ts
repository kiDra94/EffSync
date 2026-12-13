import {
  contentContradictsExtension,
  downloadContentType,
  storedMimeType,
} from "./file-type";

// #174 SR4 (SECURITY_REVIEW.md Vuln 3): the type of an upload and of its
// download never comes from the client and is never HTML or SVG.
describe("file types", () => {
  describe("contentContradictsExtension", () => {
    it.each([".pdf", ".png", ".jpg", ".jpeg", ".gif", ".bmp", ".webp"])(
      "refuses %s content without its magic bytes",
      (extension) => {
        expect(contentContradictsExtension(extension, null)).toBe(true);
      },
    );

    it("refuses content of another type", () => {
      expect(contentContradictsExtension(".png", "application/pdf")).toBe(true);
      expect(contentContradictsExtension(".txt", "image/png")).toBe(true);
    });

    it("accepts matching content, and text or Office files without magic bytes", () => {
      expect(contentContradictsExtension(".png", "image/png")).toBe(false);
      expect(contentContradictsExtension(".jpeg", "image/jpeg")).toBe(false);
      expect(contentContradictsExtension(".txt", null)).toBe(false);
      expect(contentContradictsExtension(".docx", null)).toBe(false);
    });
  });

  describe("storedMimeType", () => {
    it.each([
      [".txt", "text/plain"],
      [".md", "text/markdown"],
      [".csv", "text/csv"],
      [".png", "image/png"],
      [".pdf", "application/pdf"],
      [".rtf", "application/rtf"],
      [
        ".docx",
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      ],
      [".html", "application/octet-stream"],
      ["", "application/octet-stream"],
    ])("stores %s as %s", (extension, mime) => {
      expect(storedMimeType(extension)).toBe(mime);
    });
  });

  describe("downloadContentType", () => {
    it.each([
      ["text/plain", "text/plain; charset=utf-8"],
      ["text/markdown", "text/plain; charset=utf-8"],
      ["text/csv", "text/plain; charset=utf-8"],
      ["text/rtf", "text/plain; charset=utf-8"],
      ["TEXT/PLAIN; charset=latin1", "text/plain; charset=utf-8"],
      ["image/png", "image/png"],
      ["application/pdf", "application/pdf"],
      ["application/msword", "application/msword"],
      ["text/html", "application/octet-stream"],
      ["image/svg+xml", "application/octet-stream"],
      ["application/xhtml+xml", "application/octet-stream"],
      ["text/xml", "application/octet-stream"],
      ["text/javascript", "application/octet-stream"],
      ["", "application/octet-stream"],
      [null, "application/octet-stream"],
    ])("sends %p as %s", (stored, sent) => {
      expect(downloadContentType(stored)).toBe(sent);
    });
  });
});
