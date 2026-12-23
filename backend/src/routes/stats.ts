// src/routes/stats.ts
import { Router } from 'express';
import { authenticate } from '../middleware/authenticate';
import { requireRole } from '../middleware/requireRole';
import { getStats } from '../repositories/statsRepository';

export const statsRouter = Router();
statsRouter.get('/', authenticate, requireRole('technician', 'admin'), (req, res) => {
  res.json(getStats());
});
