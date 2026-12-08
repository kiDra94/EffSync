/**
 * #147 FE12 (decision K12): a chat attachment is a document, named in the
 * message's file_path as "document:<id>". The id, or null for anything else.
 */
export function attachedDocumentId(filePath: string): number | null {
  const match = /^document:(\d{1,9})$/.exec(filePath);
  return match ? Number(match[1]) : null;
}
