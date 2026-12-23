import { z } from 'zod';

export const typeSchema = z.object({
    name: z.string().trim().min(1).max(100),
    inspectionIntervalDays: z.number().int().positive().max(3650),
});
export type TypeInput = z.infer<typeof typeSchema>;