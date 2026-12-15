import { IsNotEmpty, IsString, ValidateIf } from "class-validator";
import { PartialType } from "@nestjs/mapped-types";
import { CreateClassDto } from "./create-class.dto";

/** Body of PATCH /api/classes/{id}: the fields to change. */
export class UpdateClassDto extends PartialType(CreateClassDto) {
  /** The new name; left out, it stays; never empty. */
  @ValidateIf((_, value) => value !== undefined)
  @IsString()
  @IsNotEmpty()
  name?: string;
}
