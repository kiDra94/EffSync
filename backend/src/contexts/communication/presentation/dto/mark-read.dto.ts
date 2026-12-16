import { ApiPropertyOptional } from "@nestjs/swagger";
import { IsInt, IsOptional, Min } from "class-validator";

/** #160 (RT1 review): how far the client has shown the room. */
export class MarkReadDto {
  @ApiPropertyOptional({
    description:
      "The newest message the client has shown; without it, the room's newest. Capped at the room's newest message.",
  })
  @IsOptional()
  @IsInt()
  @Min(1)
  message_id?: number;
}
