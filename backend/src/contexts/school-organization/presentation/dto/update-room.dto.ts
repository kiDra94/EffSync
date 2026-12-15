import { IsNotEmpty, IsString, ValidateIf } from "class-validator";
import { PartialType } from "@nestjs/mapped-types";
import { CreateRoomDto } from "./create-room.dto";

/** Body of PATCH /api/rooms/{id}: the fields to change. */
export class UpdateRoomDto extends PartialType(CreateRoomDto) {
  /** The new name; left out, it stays; never empty. */
  @ValidateIf((_, value) => value !== undefined)
  @IsString()
  @IsNotEmpty()
  name?: string;
}
