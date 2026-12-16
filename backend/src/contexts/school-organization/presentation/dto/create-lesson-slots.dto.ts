import {
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsDateString,
  Min,
  Max,
} from "class-validator";

/** Body of POST /api/lesson-slots: one lesson of a timetable. */
export class CreateLessonSlotDto {
  /** The timetable the lesson belongs to. */
  @IsInt()
  @IsNotEmpty()
  schedule_id!: number;

  /** The lesson's subject. */
  @IsInt()
  @IsOptional()
  subject_id?: number;

  /** The teacher who gives the lesson. */
  @IsInt()
  @IsOptional()
  teacher_id?: number;

  /** The room of the lesson. */
  @IsInt()
  @IsOptional()
  room_id?: number;

  /** The weekday, 1 (Monday) to 7 (Sunday). */
  @IsInt()
  @Min(1)
  @Max(7)
  day_of_week!: number;

  /** The lesson's number in the day; the first lesson is 1. */
  @IsInt()
  @Min(1)
  lesson_number!: number;

  /**
   * When the lesson starts, as an ISO 8601 time; only the time of day
   * counts.
   */
  @IsDateString()
  @IsOptional()
  start_time?: string;

  /** When the lesson ends, as an ISO 8601 time; only the time of day counts. */
  @IsDateString()
  @IsOptional()
  end_time?: string;
}
