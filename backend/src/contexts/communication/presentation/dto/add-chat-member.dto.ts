import { IsInt } from "class-validator";

export class AddChatMemberDto {
  /** The user who joins the room. */
  @IsInt() userId!: number;
}
