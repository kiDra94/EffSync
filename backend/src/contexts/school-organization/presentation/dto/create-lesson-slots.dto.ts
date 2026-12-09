import {
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsDateString,
  Min,
  Max,
} from "class-validator";

export class CreateLessonSlotDto {
  @IsInt()
  @IsNotEmpty()
  schedule_id!: number;

  @IsInt()
  @IsOptional()
  subject_id?: number;

  @IsInt()
  @IsOptional()
  teacher_id?: number;

  @IsInt()
  @IsOptional()
  room_id?: number;

  @IsInt()
  @Min(1)
  @Max(7)
  day_of_week!: number;

  // #156 LE1: the 1st lesson is the first
  @IsInt()
  @Min(1)
  lesson_number!: number;

  @IsDateString()
  @IsOptional()
  start_time?: string;

  @IsDateString()
  @IsOptional()
  end_time?: string;
}
