import { PartialType } from "@nestjs/mapped-types";
import { CreateNoteDto } from "./create-note.dto";

/** Body of PATCH /api/notes/{id}: the fields to change. */
export class UpdateNoteDto extends PartialType(CreateNoteDto) {}
