// src/utils/parseId.ts   (use instead of Number(req.params.id) in every route)
import { AppError } from '../error';

export function parseId(raw: string | string[] | undefined): number {
  const n = Number(Array.isArray(raw) ? raw[0] : raw);
  if (!Number.isInteger(n) || n <= 0) throw new AppError(400, 'VALIDATION', 'Invalid id');
  return n;
}
