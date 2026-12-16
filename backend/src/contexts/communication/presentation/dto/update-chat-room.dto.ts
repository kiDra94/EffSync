import { IsOptional, IsString } from "class-validator";

/**
 * #174 SR2: a room's creator may only rename it. The links (task, class,
 * direct chat) and the privacy flag stay as the server set them, or a room
 * of one's own could take over another chat (SECURITY_REVIEW.md Vuln 1).
 */
export class UpdateChatRoomDto {
  /** The room's new name. */
  @IsString() @IsOptional() name?: string;
}
