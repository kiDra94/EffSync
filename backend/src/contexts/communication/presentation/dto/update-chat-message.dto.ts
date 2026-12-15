import { PartialType } from "@nestjs/mapped-types";
import { CreateChatMessageDto } from "./create-chat-message.dto";

/** Body of PATCH /api/chat-rooms/messages/{id}: the new text. */
export class UpdateChatMessageDto extends PartialType(CreateChatMessageDto) {}
