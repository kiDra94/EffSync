import { IsInt, IsNotEmpty, IsString, IsOptional, Min } from "class-validator";

/** Body of POST /api/rooms. */
export class CreateRoomDto {
  /** The room's name. */
  @IsString()
  @IsNotEmpty()
  name!: string;

  /** The kind of room, such as a lab. */
  @IsString()
  @IsOptional()
  type?: string;

  /** How many people fit. */
  @IsInt()
  @Min(1)
  @IsOptional()
  capacity?: number;

  /** The building the room is in. */
  @IsString()
  @IsOptional()
  building?: string;
}
