import { PartialType } from "@nestjs/mapped-types";
import { CreateTaskDto } from "./create-task.dto";
import { Type } from "class-transformer";
import {
  IsOptional,
  IsBoolean,
  IsString,
  IsDateString,
  ValidateNested,
} from "class-validator";
import { ConditionNodeDto } from "./condition-node.dto";

export class UpdateTaskDto extends PartialType(CreateTaskDto) {
  /** The task completes itself once its completion rule holds. */
  @IsOptional()
  @IsBoolean()
  auto_complete?: boolean;

  /** Ignored: POST /api/tasks/{id}/lock and /unlock change the lock. */
  @IsOptional()
  @IsBoolean()
  is_locked?: boolean;

  /** Ignored, like is_locked. */
  @IsOptional()
  @IsString()
  locked_reason?: string;

  /** Ignored, like is_locked. */
  @IsOptional()
  @IsDateString()
  locked_until?: Date;

  /** The rule of subtasks that completes this task when auto_complete is on. */
  @IsOptional()
  @ValidateNested()
  @Type(() => ConditionNodeDto)
  completion_rule?: ConditionNodeDto;
}
