import { Injectable } from "@nestjs/common";
import { DocumentAccessService } from "../../documents-notes/application";
import { AttachmentAccess } from "../application/ports/attachment-access";

/** AttachmentAccess through documents-notes' access rules (#147 FE12, K12). */
@Injectable()
export class DocumentAttachmentAccess extends AttachmentAccess {
  constructor(private readonly access: DocumentAccessService) {
    super();
  }

  // the own rights only: a document reached through a room isn't passed on
  canRead(documentId: number, userId: number, role?: string) {
    return this.access.canAccess(documentId, userId, role, { viaChat: false });
  }
}
