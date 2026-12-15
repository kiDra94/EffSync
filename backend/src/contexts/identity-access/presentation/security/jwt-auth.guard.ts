import { Injectable } from "@nestjs/common";
import { AuthGuard } from "@nestjs/passport";

/**
 * Lets a request through only with a valid bearer token; JwtStrategy checks it.
 */
@Injectable()
export class JwtAuthGuard extends AuthGuard("jwt") {}
