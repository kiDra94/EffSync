import {
  ArrayMaxSize,
  IsArray,
  MaxLength,
  IsInt,
  IsNotEmpty,
  IsString,
  IsOptional,
  IsEnum,
  IsDateString,
  Min,
  Max,
} from "class-validator";
import { task_status } from "@prisma/client";

/** Body of POST /api/tasks and of POST /api/tasks/{id}/subtasks. */
export class CreateTaskDto {
  /** The task's title. */
  @IsString() @IsNotEmpty() title: string;
  /** What is to be done, as plain text. */
  @IsString() @IsOptional() description?: string;
  /** The column on the board; COMPLETED needs progress 100. */
  @IsEnum(task_status) @IsOptional() status?: task_status;
  /** Progress in percent, 0–100. */
  @IsInt() @Min(0) @Max(100) @IsOptional() progress?: number;
  /** The deadline as an ISO 8601 date or time. */
  @IsString() @IsNotEmpty() deadline: string;
  /** Ignored: the creator is always the requester. */
  @IsInt() @IsOptional() created_by?: number;
  /** The user the task is assigned to; becomes a member of the task. */
  @IsInt() @IsOptional() assigned_to?: number;
  /** The parent task, for a subtask; the requester must be in its project. */
  @IsInt() @IsOptional() parent_task_id?: number;
  /** The priority, by its id. */
  @IsInt() @IsOptional() priority_id?: number;
  /** The requester's own template the task was created from (T110, M18). */
  @IsInt() @IsOptional() template_id?: number;
  /**
   * Tag names, at most 20 of up to 50 characters (T59, decision Q8e); on
   * update they replace the task's tags.
   */
  @IsOptional()
  @IsArray()
  @ArrayMaxSize(20)
  @IsString({ each: true })
  @MaxLength(50, { each: true })
  tags?: string[];
}
