/**
 * Which uploads are accepted (M19): the allowed extensions, the MIME types
 * their content must have, and a safe stored file name. Pure rules; the
 * magic-byte detection is in infrastructure.
 */
export const ALLOWED_EXTENSIONS = new Set([
  ".pdf",
  ".jpg",
  ".jpeg",
  ".png",
  ".gif",
  ".bmp",
  ".webp",
  ".doc",
  ".docx",
  ".odt",
  ".rtf",
  ".txt",
  ".md",
  ".csv",
  ".xls",
  ".xlsx",
  ".ppt",
  ".pptx",
  ".ods",
  ".odp",
]);

const EXPECTED_MIME_BY_EXTENSION: Record<string, string[]> = {
  ".pdf": ["application/pdf"],
  ".jpg": ["image/jpeg"],
  ".jpeg": ["image/jpeg"],
  ".png": ["image/png"],
  ".gif": ["image/gif"],
  ".bmp": ["image/bmp"],
  ".webp": ["image/webp"],
  ".doc": ["application/msword"],
  ".docx": [
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  ],
  ".odt": ["application/vnd.oasis.opendocument.text"],
  ".rtf": ["application/rtf", "text/rtf"],
  ".txt": ["text/plain"],
  ".md": ["text/markdown", "text/plain"],
  ".csv": ["text/csv", "application/csv"],
  ".xls": ["application/vnd.ms-excel"],
  ".xlsx": [
    "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  ],
  ".ppt": ["application/vnd.ms-powerpoint"],
  ".pptx": [
    "application/vnd.openxmlformats-officedocument.presentationml.presentation",
  ],
  ".ods": ["application/vnd.oasis.opendocument.spreadsheet"],
  ".odp": ["application/vnd.oasis.opendocument.presentation"],
};

/** The last path part, like path.basename on POSIX (no Node import in domain). */
function baseName(fileName: string): string {
  const parts = fileName.replace(/\/+$/, "").split("/");
  return parts[parts.length - 1] ?? "";
}

/** The lower-case extension with its dot, like path.extname. */
export function extensionOf(fileName: string): string {
  const name = baseName(fileName);
  const dot = name.lastIndexOf(".");
  return dot > 0 ? name.slice(dot).toLowerCase() : "";
}

/**
 * #174 SR4: the types a browser shows itself. Their content must have their
 * magic bytes, so an SVG or HTML file can't pass as one.
 */
const NEEDS_MAGIC_BYTES = new Set([
  ".pdf",
  ".jpg",
  ".jpeg",
  ".png",
  ".gif",
  ".bmp",
  ".webp",
]);

/**
 * Whether the content contradicts the extension: detected as another type,
 * or not detected for a type that must be.
 */
export function contentContradictsExtension(
  extension: string,
  detectedMime: string | null,
): boolean {
  if (!detectedMime) return NEEDS_MAGIC_BYTES.has(extension);
  const expected = EXPECTED_MIME_BY_EXTENSION[extension] ?? [];
  return expected.length > 0 && !expected.includes(detectedMime.toLowerCase());
}

/**
 * #174 SR4 (SECURITY_REVIEW.md Vuln 3): the type an upload is stored with,
 * from its extension alone. The client's Content-Type is never used: it was
 * how a .txt became text/html.
 */
export function storedMimeType(extension: string): string {
  return EXPECTED_MIME_BY_EXTENSION[extension]?.[0] ?? OCTET_STREAM;
}

const OCTET_STREAM = "application/octet-stream";
const KNOWN_TYPES = Object.values(EXPECTED_MIME_BY_EXTENSION).flat();
const PLAIN_TEXT = new Set(KNOWN_TYPES.filter((m) => m.startsWith("text/")));
const DOWNLOADABLE_AS_IS = new Set(
  KNOWN_TYPES.filter((mime) => !PLAIN_TEXT.has(mime)),
);

/**
 * The Content-Type of a download: the known text types as plain text, the
 * other known types as they are, anything else (an older row's text/html or image/svg+xml) as
 * bytes. A browser never gets HTML or SVG from a document.
 */
export function downloadContentType(storedMime: string | null): string {
  const base = (storedMime ?? "").split(";")[0].trim().toLowerCase();
  if (PLAIN_TEXT.has(base)) return "text/plain; charset=utf-8";
  return DOWNLOADABLE_AS_IS.has(base) ? base : OCTET_STREAM;
}

/** A file name without path parts or control and special characters. */
export function sanitizeFileName(fileName: string): string {
  const safeName = baseName(fileName || "upload.bin")
    .trim()
    // strips control characters from uploaded file names on purpose
    // eslint-disable-next-line no-control-regex
    .replace(/[\x00-\x1F\x7F]/g, "")
    .replace(/[^a-zA-Z0-9._\- ]+/g, "_")
    .replace(/\s+/g, " ")
    .trim();
  return safeName || "upload.bin";
}
