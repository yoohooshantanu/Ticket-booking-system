import type { NextFunction, Request, Response } from 'express';
import jwt, { type JwtPayload } from 'jsonwebtoken';
import { config } from '../config';
import { UnauthorizedError } from '../errors';
import { USER_ROLES, type UserRole } from '../types';

function isUserRole(value: unknown): value is UserRole {
  return value === USER_ROLES.USER || value === USER_ROLES.ADMIN;
}

/**
 * Authenticates incoming requests by verifying Bearer JWT tokens and attaching req.user.
 */
export function authenticate(req: Request, _res: Response, next: NextFunction): void {
  const authHeader = req.headers.authorization;
  if (!authHeader) {
    return next(new UnauthorizedError('Authentication required'));
  }

  const parts = authHeader.split(' ');
  if (parts.length !== 2 || parts[0] !== 'Bearer' || !parts[1]) {
    return next(new UnauthorizedError('Invalid authorization header'));
  }

  try {
    const decoded = jwt.verify(parts[1], config.jwtSecret) as JwtPayload | string;
    if (
      typeof decoded === 'string' ||
      typeof decoded.sub !== 'string' ||
      !isUserRole(decoded.role)
    ) {
      return next(new UnauthorizedError('Invalid token payload'));
    }

    req.user = {
      id: decoded.sub,
      role: decoded.role,
    };
    next();
  } catch {
    next(new UnauthorizedError('Invalid or expired token'));
  }
}
