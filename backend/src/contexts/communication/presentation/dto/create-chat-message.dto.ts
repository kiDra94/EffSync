import { IsInt, IsNotEmpty, IsString, IsOptional } from "class-validator";

/**
 * A chat message's fields; POST /api/chat-rooms/{id}/messages reads message (or
 * content) and file_path.
 */
export class CreateChatMessageDto {
  /** Ignored: the room comes from the path. */
  @IsInt() @IsNotEmpty() room_id!: number;
  /** Ignored: the sender is the requester. */
  @IsInt() @IsNotEmpty() user_id!: number;
  /** The message's text. */
  @IsString() @IsNotEmpty() message!: string;
  /** A file's path, shown with the message. */
  @IsString() @IsOptional() file_path?: string;
}
