import { IsBoolean, IsInt, IsOptional, IsString } from "class-validator";

/** Body of POST /api/chat-rooms: a room of one's own. */
export class CreateChatRoomDto {
  /** The room's name. */
  @IsString() @IsOptional() name?: string;
  /** Ignored: a task's chat opens through its own route. */
  @IsInt() @IsOptional() task_id?: number;
  /** Ignored: a class's chat opens through its own route. */
  @IsInt() @IsOptional() class_id?: number;
  /** Marks the room as private; direct chats are, task and class chats are not. */
  @IsBoolean() @IsOptional() is_private?: boolean;
  /** Ignored: POST /api/chat-rooms/direct opens direct chats. */
  @IsString() @IsOptional() direct_chat_hash?: string;
}
