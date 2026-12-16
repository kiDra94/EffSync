import {
  ApiBearerAuth,
  ApiForbiddenResponse,
  ApiOperation,
  ApiTags,
  ApiUnauthorizedResponse,
} from "@nestjs/swagger";
import { PermissionFlag } from "../../identity-access/application";
import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  ParseIntPipe,
  Req,
  UseGuards,
} from "@nestjs/common";
import type { AuthenticatedRequest } from "../../../shared/presentation/security";
import { LessonSlotService } from "../application/lesson-slots.service";
import { CreateLessonSlotDto } from "./dto/create-lesson-slots.dto";
import { UpdateLessonSlotDto } from "./dto/update-lesson-slots.dto";
import {
  JwtAuthGuard,
  PermissionsGuard,
  Permissions,
} from "../../../shared/presentation/security";

/**
 * The routes of /api/lesson-slots: a timetable's lessons, and the user's own.
 */
@ApiTags("lesson-slots")
@ApiBearerAuth()
@ApiUnauthorizedResponse({ description: "Kein oder ungültiges Token" })
@ApiForbiddenResponse({ description: "Fehlende Rolle oder Berechtigung" })
@UseGuards(JwtAuthGuard, PermissionsGuard)
@Controller("lesson-slots")
export class LessonSlotController {
  constructor(private readonly lessonSlotService: LessonSlotService) {}

  @ApiOperation({
    summary: "Create a lesson slot",
    // #156 LE1 (decision P1): the checks before the write
    description:
      "409 when another lesson of the timetable has the same lesson number or overlapping times on that weekday (lessons may touch); 400 when the end isn't after the start, or the timetable, subject, room or teacher doesn't exist.",
  })
  @Post()
  @Permissions("manage_classes", PermissionFlag.WRITE)
  create(@Body() createLessonSlotDto: CreateLessonSlotDto) {
    return this.lessonSlotService.create(createLessonSlotDto);
  }

  @ApiOperation({ summary: "List the lesson slots" })
  @Get()
  @Permissions("view_schedules")
  findAll() {
    return this.lessonSlotService.findAll();
  }

  // #147 FE7 (decision K2); before ":id", which would read "mine" as an id
  @ApiOperation({
    summary:
      "The signed-in user's lessons: taught (teacher) or through the class schedule (student), with subject, room and class names",
    // #153 FG1 (decision P3): the answer's fields are described here
    description:
      "Each slot has subject_name, room_name, class_name and teacher_name (first and last name); null where the slot has none.",
  })
  @Get("mine")
  @Permissions("view_schedules")
  findMine(@Req() req: AuthenticatedRequest) {
    return this.lessonSlotService.findMine(req.user.userId);
  }

  @ApiOperation({ summary: "One lesson slot" })
  @Get(":id")
  @Permissions("view_schedules")
  findOne(@Param("id", ParseIntPipe) id: number) {
    return this.lessonSlotService.findOne(id);
  }

  @ApiOperation({
    summary: "Change a lesson slot",
    // the change is checked together with the stored lesson
    description:
      "409 when another lesson of the timetable has the same lesson number or overlapping times on that weekday (lessons may touch); 400 when the end isn't after the start, or the timetable, subject, room or teacher doesn't exist.",
  })
  @Patch(":id")
  @Permissions("manage_classes", PermissionFlag.WRITE)
  update(
    @Param("id", ParseIntPipe) id: number,
    @Body() updateLessonSlotDto: UpdateLessonSlotDto,
  ) {
    return this.lessonSlotService.update(id, updateLessonSlotDto);
  }

  @ApiOperation({ summary: "Delete a lesson slot" })
  @Delete(":id")
  @Permissions("manage_classes", PermissionFlag.EXECUTE)
  remove(@Param("id", ParseIntPipe) id: number) {
    return this.lessonSlotService.remove(id);
  }
}
