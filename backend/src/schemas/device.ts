import { z } from 'zod';

export const createDevice = z.object({
  name: z.string().trim().min(1).max(100),
  serialNumber: z.string().trim().min(1).max(50),
  deviceTypeId: z.number().int().positive(),
  locationId: z.number().int().positive(),
  purchaseDate: z.iso.date(),
  status: z.enum(['in_service', 'under_repair', 'withdrawn']).optional(),
});

export const pastDate = z.string()
  .regex(/^[0-9]{4}-[0-9]{2}-[0-9]{2}$/, 'Use the format YYYY-MM-DD')
  .refine((s) => !Number.isNaN(Date.parse(s)), 'Not a real date')
  .refine((s) => s <= new Date().toISOString().slice(0, 10), 'Date cannot be in the future');

export const deviceSchema = z.object({
  name: z.string().trim().min(1).max(100),
  serialNumber: z.string().trim().min(1).max(50),
  deviceTypeId: z.number().int().positive(),
  locationId: z.number().int().positive(),
  purchaseDate: pastDate,
});

export type CreateDevice = z.infer<typeof createDevice>;