import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { IsNotEmpty, IsOptional, IsString, MaxLength } from "class-validator";

/** A template is a name and a description (decision H2, M18). */
export class CreateTaskTemplateDto {
  /** The template's name; a task created from it gets it as its title. */
  @ApiProperty({ example: "Hausübung" })
  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  name: string;

  /** The text a task created from it gets as its description. */
  @ApiPropertyOptional({ example: "Kapitel lesen und die Aufgaben lösen" })
  @IsString()
  @IsOptional()
  @MaxLength(5000)
  description?: string;
}
