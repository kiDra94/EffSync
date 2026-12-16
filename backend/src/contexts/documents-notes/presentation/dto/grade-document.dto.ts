import { IsOptional, IsString, MaxLength } from "class-validator";

/**
 * Body of PATCH /api/documents/{id}/grade: the grade and the feedback on a
 * submission.
 */
export class GradeDocumentDto {
  /** The grade, as the teacher writes it (such as 1 or sehr gut). */
  @IsOptional()
  @IsString()
  @MaxLength(32)
  grade?: string;

  /** The teacher's feedback on the submission. */
  @IsOptional()
  @IsString()
  @MaxLength(2000)
  feedback?: string;
}
