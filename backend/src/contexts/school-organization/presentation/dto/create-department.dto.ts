import { IsNotEmpty, IsString, MaxLength } from "class-validator";

/** Body of POST /api/departments. */
export class CreateDepartmentDto {
  /** The department's name. */
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  name!: string;
}
