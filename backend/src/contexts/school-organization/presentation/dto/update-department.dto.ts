import { IsNotEmpty, IsString, ValidateIf } from "class-validator";
import { PartialType } from "@nestjs/mapped-types";
import { CreateDepartmentDto } from "./create-department.dto";

/** Body of PATCH /api/departments/{id}. */
export class UpdateDepartmentDto extends PartialType(CreateDepartmentDto) {
  /** The new name; left out, it stays; never empty. */
  @ValidateIf((_, value) => value !== undefined)
  @IsString()
  @IsNotEmpty()
  name?: string;
}
