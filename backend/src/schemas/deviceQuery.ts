// src/schemas/deviceQuery.ts   (every query parameter is validated and typed)
import { z } from 'zod';

const emptyToUndefined = <T extends z.ZodTypeAny>(schema: T) =>
  z.preprocess((v) => (v === '' ? undefined : v), schema);

export const deviceQuerySchema = z.object({
  q: emptyToUndefined(z.string().trim().max(100).optional()),
  typeId: emptyToUndefined(z.coerce.number().int().positive().optional()),
  locationId: emptyToUndefined(z.coerce.number().int().positive().optional()),
  status: emptyToUndefined(z.enum(['in_service', 'under_repair', 'withdrawn']).optional()),
  inspection: emptyToUndefined(z.enum(['due', 'overdue', 'ok']).optional()),
  sort: z.enum(['name', 'serial', 'purchased']).default('name'),
  dir: z.enum(['asc', 'desc']).default('asc'),
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(20),   // capped on the server
});
export type DeviceQuery = z.infer<typeof deviceQuerySchema>;