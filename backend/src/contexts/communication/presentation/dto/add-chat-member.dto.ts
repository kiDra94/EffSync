import { IsInt } from "class-validator";

/** Body of POST /api/chat-rooms/{id}/members. */
export class AddChatMemberDto {
  /** The user who joins the room. */
  @IsInt() userId!: number;
}
