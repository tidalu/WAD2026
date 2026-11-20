import type { RequestHandler } from 'express';
import jwt from 'jsonwebtoken';
import { AppError } from '../error';
import { findById } from '../repositories/userRepository';

export const authenticate: RequestHandler = (req, res, next) => {
  const [scheme, raw] = (req.headers.authorization ?? '').split(' ');
  if (scheme !== 'Bearer' || !raw) {
    return next(new AppError(401, 'UNAUTHENTICATED', 'Missing token'));
  }
  try {
    const payload = jwt.verify(raw, process.env.JWT_SECRET as string) as jwt.JwtPayload;
    const user = findById(Number(payload.sub));
    if (!user || !user.is_active) throw new Error('inactive');
    req.user = user;
    next();
  } catch {
    next(new AppError(401, 'UNAUTHENTICATED', 'Invalid or expired token'));
  }
};