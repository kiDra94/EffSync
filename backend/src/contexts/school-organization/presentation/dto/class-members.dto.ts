import { ArrayUnique, IsArray, IsInt } from "class-validator";

/** The class's students after the change (decision D2). */
export class ReplaceClassStudentsDto {
  /**
   * Every student of the class afterwards; one that is left out leaves the
   * class.
   */
  @IsArray()
  @ArrayUnique()
  @IsInt({ each: true })
  student_ids!: number[];
}

/** The class's teachers after the change (decision D2). */
export class ReplaceClassTeachersDto {
  /**
   * Every teacher of the class afterwards; one that is left out leaves the
   * class.
   */
  @IsArray()
  @ArrayUnique()
  @IsInt({ each: true })
  teacher_ids!: number[];
}
