import {
  IsNotEmpty,
  IsString,
  IsOptional,
  IsDateString,
} from "class-validator";

export class CreateScheduleDto {
  /** The timetable's name. */
  @IsString()
  @IsNotEmpty()
  name!: string;

  /** The first day it is valid; before valid_to. */
  @IsDateString()
  @IsOptional()
  valid_from?: string;

  /** The last day it is valid. */
  @IsDateString()
  @IsOptional()
  valid_to?: string;
}
