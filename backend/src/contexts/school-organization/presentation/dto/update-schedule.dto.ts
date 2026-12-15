import { PartialType } from "@nestjs/mapped-types";
import { CreateScheduleDto } from "./create-schedule.dto";

/** Body of PATCH /api/schedules/{id}: the fields to change. */
export class UpdateScheduleDto extends PartialType(CreateScheduleDto) {}
