import { z } from 'zod';

export const createDevice = z.object({
  name: z.string().trim().min(1).max(100),
  serialNumber: z.string().trim().min(1).max(50),
  deviceTypeId: z.number().int().positive(),
  locationId: z.number().int().positive(),
  purchaseDate: z.iso.date(),
  status: z.enum(['in_service', 'under_repair', 'withdrawn']).optional(),
});

export type CreateDevice = z.infer<typeof createDevice>;