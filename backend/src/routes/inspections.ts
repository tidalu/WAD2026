// src/routes/inspections.ts
import { Router } from 'express';
import { authenticate } from '../middleware/authenticate';
import { requireRole } from '../middleware/requireRole';
import { listDue } from '../repositories/inspectionRepository';

export const inspectionsRouter = Router();
inspectionsRouter.get('/due', authenticate, requireRole('technician', 'admin'), (req, res) => {
  res.json(listDue());
});

