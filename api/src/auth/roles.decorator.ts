import { SetMetadata } from '@nestjs/common';
import { Role } from '@prisma/client';

export const ROLES_KEY = 'roles';

/** Usage: @Roles(Role.LIBRARIAN) on a route or controller. */
export const Roles = (...roles: Role[]) => SetMetadata(ROLES_KEY, roles);
