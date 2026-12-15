import {
  IsInt,
  IsNotEmpty,
  IsString,
  IsOptional,
  IsBoolean,
} from "class-validator";

/** Body of POST /api/notifications. */
export class CreateNotificationDto {
  /** The user who gets the notification. */
  @IsInt()
  @IsNotEmpty()
  user_id!: number;

  /** The kind of notification, such as task_assigned. */
  @IsString()
  @IsNotEmpty()
  type!: string;

  /** The text the user sees. */
  @IsString()
  @IsNotEmpty()
  text!: string;

  /** Whether it starts as read; unread by default. */
  @IsBoolean()
  @IsOptional()
  is_read?: boolean;
}
