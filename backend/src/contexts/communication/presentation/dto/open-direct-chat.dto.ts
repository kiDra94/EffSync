import { IsInt, Min } from "class-validator";

/** The other person of a direct chat (T113). */
export class OpenDirectChatDto {
  /** The other person of the direct chat. */
  @IsInt()
  @Min(1)
  user_id!: number;
}
