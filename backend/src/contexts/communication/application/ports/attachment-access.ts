/**
 * #147 FE12 (decision K12): whether a user may read a document, so a chat
 * message can only name a document its sender may read (otherwise sending it
 * would open a foreign document to the room). By the user's own rights, not
 * through a room it was sent in, so a room's grant isn't passed on (FE12
 * review). Bound to documents-notes' access rules in the infrastructure.
 */
export abstract class AttachmentAccess {
  abstract canRead(
    documentId: number,
    userId: number,
    role?: string,
  ): Promise<boolean>;
}
