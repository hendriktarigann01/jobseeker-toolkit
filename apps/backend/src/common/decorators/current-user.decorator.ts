import { createParamDecorator, ExecutionContext } from "@nestjs/common";

export interface RequestUser {
  id: string;
  email: string;
}

/**
 * Extracts the authenticated user (attached by JwtAuthGuard) from the request.
 * Usage: `getProfile(@CurrentUser() user: RequestUser)`
 */
export const CurrentUser = createParamDecorator(
  (_data: unknown, ctx: ExecutionContext): RequestUser => {
    const request = ctx.switchToHttp().getRequest();
    return request.user;
  },
);
