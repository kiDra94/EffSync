import { IsNotEmpty, IsString, MaxLength } from "class-validator";

/** Body of PATCH /api/documents/{id}: the new file name. */
export class UpdateDocumentDto {
  /** The document's new file name. */
  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  name!: string;
}
