import { PartialType } from "@nestjs/mapped-types";
import { CreateLessonSlotDto } from "./create-lesson-slots.dto";

/** Body of PATCH /api/lesson-slots/{id}: the fields to change. */
export class UpdateLessonSlotDto extends PartialType(CreateLessonSlotDto) {}
