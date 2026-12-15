import { PartialType } from "@nestjs/swagger";
import { CreateTaskTemplateDto } from "./create-task-template.dto";

/** Body of PATCH /api/tasks/templates/{templateId}. */
export class UpdateTaskTemplateDto extends PartialType(CreateTaskTemplateDto) {}
