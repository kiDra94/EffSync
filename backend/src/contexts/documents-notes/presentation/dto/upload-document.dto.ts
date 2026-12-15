import { Type } from "class-transformer";
import { IsInt, IsOptional } from "class-validator";

export class UploadDocumentDto {
  /**
   * The task the document is handed in for; the uploader must be allowed to
   * link to it.
   */
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  taskId?: number;
}
