import { IsNotEmpty, IsString, ValidateIf } from "class-validator";
import { PartialType } from "@nestjs/swagger";
import { CreateSubjectDto } from "./create-subject.dto";

/** Body of PATCH /api/subjects/{id}: the fields to change. */
export class UpdateSubjectDto extends PartialType(CreateSubjectDto) {
  /** The new name; left out, it stays; never empty. */
  @ValidateIf((_, value) => value !== undefined)
  @IsString()
  @IsNotEmpty()
  name?: string;
}
