import type { RequestHandler } from 'express';
import type { ZodType } from 'zod';
import { AppError } from '../error';

export const validate = (schema: ZodType): RequestHandler => (req, res, next) => {
  const result = schema.safeParse(req.body);
  if (!result.success) {
    return next(new AppError(400, 'VALIDATION', 'Invalid input', result.error.issues));
  }
  req.body = result.data;   // trimmed and lowercased values replace the raw ones
  next();
};