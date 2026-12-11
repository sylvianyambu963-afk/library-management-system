import { Role } from '@prisma/client';
import { Request } from 'express';

/** Data stored inside the signed JWT. */
export interface JwtPayload {
  sub: number;
  email: string;
  role: Role;
}

/** What JwtStrategy.validate() attaches to req.user. */
export interface AuthUser {
  id: number;
  email: string;
  role: Role;
}

export interface AuthenticatedRequest extends Request {
  user: AuthUser;
}
