// src/middleware/requireRole.ts
import type { RequestHandler } from 'express';
import { AppError } from '../error';
import type { Role } from '../repositories/userRepository';

export const requireRole = (...roles: Role[]): RequestHandler => (req, res, next) => {
  if (req.user && roles.includes(req.user.role)) return next();
  next(new AppError(403, 'FORBIDDEN', 'You are not allowed to do this'));
};

// usage in a router, always after authenticate
