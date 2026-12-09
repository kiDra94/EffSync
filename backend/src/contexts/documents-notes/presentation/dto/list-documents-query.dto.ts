import { ApiPropertyOptional } from "@nestjs/swagger";
import { Type } from "class-transformer";
import { IsInt, IsOptional, Min } from "class-validator";

/** #153 FG2 (G5): GET /documents, optionally only one task's documents. */
export class ListDocumentsQueryDto {
  @ApiPropertyOptional({
    description:
      "Only the documents linked to this task, with the same access rules",
    minimum: 1,
  })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  task_id?: number;
}
