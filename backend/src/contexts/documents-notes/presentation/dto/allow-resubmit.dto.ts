import { IsDateString, IsOptional } from "class-validator";

/**
 * Body of PATCH /api/documents/{id}/allow-resubmit: the student may hand in
 * again.
 */
export class AllowResubmitDto {
  /** the new deadline (ISO date); without it the deadline stays */
  @IsOptional()
  @IsDateString()
  new_deadline?: string;
}
