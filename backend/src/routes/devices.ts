import { Router } from 'express';
import { db } from '../db/connections';
import { authenticate } from '../middleware/authenticate';
import { requireRole } from '../middleware/requireRole';
import { validate } from '../middleware/validate';
import { createDevice, type CreateDevice } from '../schemas/device';

export const devicesRouter = Router();

devicesRouter.post(
  '/',
  authenticate,
  requireRole('technician', 'admin'),
  validate(createDevice),
  (req, res) => {
    const device = req.body as CreateDevice;
    const status = device.status ?? 'in_service';
    const result = db.prepare(`
      INSERT INTO devices
        (name, serial_number, device_type_id, location_id, purchase_date, status)
      VALUES (?, ?, ?, ?, ?, ?)
    `).run(
      device.name,
      device.serialNumber,
      device.deviceTypeId,
      device.locationId,
      device.purchaseDate,
      status,
    );

    res.status(201).json({
      id: Number(result.lastInsertRowid),
      ...device,
      status,
    });
  },
);
