import { IsNotEmpty, IsOptional, IsString, MaxLength } from "class-validator";

/** Body of POST /api/subjects. */
export class CreateSubjectDto {
  /** The subject's name. */
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  name!: string;

  /** The short name, such as POS. */
  @IsString()
  @IsOptional()
  @MaxLength(20)
  short_name?: string;
}
