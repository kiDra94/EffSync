import { IsNotEmpty, IsString, MaxLength } from "class-validator";

export class UpdateDocumentDto {
  /** The document's new file name. */
  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  name!: string;
}
