import { RoleName } from "../../domain/role-permissions";
import { SetMetadata } from "@nestjs/common";

/** The metadata key under which Roles stores an endpoint's roles. */
export const ROLES_KEY = "roles";

/**
 * The roles an endpoint requires, checked by RolesGuard; one of them is
 * enough, and none means RolesGuard lets everyone through.
 *
 * ```ts
 * @Get()
 * @UseGuards(JwtAuthGuard, RolesGuard)
 * @Roles(RoleName.TEACHER, RoleName.ADMIN)
 * async findAll() {
 *   // only a Teacher or an Admin gets here
 * }
 * ```
 */
export const Roles = (...roles: RoleName[]) => SetMetadata(ROLES_KEY, roles);
