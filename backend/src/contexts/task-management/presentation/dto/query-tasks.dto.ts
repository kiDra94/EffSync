import {
  IsOptional,
  IsEnum,
  IsInt,
  Min,
  Max,
  IsString,
  IsBoolean,
  IsIn,
} from "class-validator";
import { Type } from "class-transformer";
import { task_status } from "@prisma/client";
import { ApiPropertyOptional } from "@nestjs/swagger";
import {
  TASK_SORT_KEYS,
  type TaskSortKey,
} from "../../application/ports/task-records";

/** The query of GET /api/tasks: filters, sorting and the page. */
export class QueryTasksDto {
  /** Only tasks in this column. */
  @ApiPropertyOptional({ enum: task_status })
  @IsOptional()
  @IsEnum(task_status)
  status?: task_status;

  /** Only tasks with this priority. */
  @ApiPropertyOptional()
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  priority_id?: number;

  /** Only tasks assigned to this user. */
  @ApiPropertyOptional()
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  assigned_to?: number;

  /** Only tasks this user created. */
  @ApiPropertyOptional()
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  created_by?: number;

  @ApiPropertyOptional({
    description: "0 for root tasks, ID for specific parent",
  })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  parent_task_id?: number;

  /** Part of the title or the description; % and _ are plain characters. */
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  search?: string;

  /** The column to sort by. */
  @ApiPropertyOptional({ enum: TASK_SORT_KEYS, default: "created_at" })
  @IsOptional()
  @IsIn(TASK_SORT_KEYS)
  sortBy?: TaskSortKey;

  /** Ascending or descending. */
  @ApiPropertyOptional({ enum: ["asc", "desc"], default: "desc" })
  @IsOptional()
  @IsEnum(["asc", "desc"])
  sortOrder?: "asc" | "desc";

  /** The page, from 1. */
  @ApiPropertyOptional({ default: 1, minimum: 1 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page?: number;

  /** Tasks per page, at most 100. */
  @ApiPropertyOptional({ default: 50, minimum: 1, maximum: 100 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  limit?: number;

  /**
   * Also returns the creator, the assignee, the priority, the parent, the
   * members, the tags and the comment and file counts.
   */
  @ApiPropertyOptional({ default: false })
  @IsOptional()
  @Type(() => Boolean)
  @IsBoolean()
  includeRelations?: boolean;
}
