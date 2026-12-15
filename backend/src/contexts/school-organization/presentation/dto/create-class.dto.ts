import { IsInt, IsNotEmpty, IsString, IsOptional } from "class-validator";

/** Body of POST /api/classes. */
export class CreateClassDto {
  /** The class's name, such as 5AHIT. */
  @IsString()
  @IsNotEmpty()
  name!: string;

  /** The department the class belongs to. */
  @IsInt()
  @IsOptional()
  department_id?: number;

  /** The class's head teacher. */
  @IsInt()
  @IsOptional()
  head_teacher_id?: number;

  /** The class's timetable. */
  @IsInt()
  @IsOptional()
  schedule_id?: number;
}
