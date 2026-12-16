import { IsIn, IsInt, IsNotEmpty, IsOptional, IsString } from "class-validator";

/** Body of POST /api/notes. */
export class CreateNoteDto {
  /** The note's title. */
  @IsString()
  @IsNotEmpty()
  title!: string;

  /** The note's text. */
  @IsString()
  @IsNotEmpty()
  description!: string;

  /** The subject the note belongs to. */
  @IsInt()
  @IsOptional()
  subject_id?: number;

  /** The priority by its id; wins over priority. */
  @IsInt()
  @IsOptional()
  priority_id?: number;

  /** The priority by its name, when priority_id is left out. */
  @IsString()
  @IsOptional()
  @IsIn(["low", "medium", "high"])
  priority?: "low" | "medium" | "high";
}
