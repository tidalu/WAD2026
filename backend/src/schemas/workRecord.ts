// src/schemas/workRecord.ts
import { z } from 'zod';
import { pastDate } from './device';

export const workRecordSchema = z.object({
    kind: z.enum(['repair', 'inspection']),
    performedOn: pastDate,
    description: z.string().trim().min(1).max(1000),
    parts: z.string().trim().max(500).optional(),
    hours: z.number().min(0).max(1000),
    faultReportId: z.number().int().positive().optional(),
});

