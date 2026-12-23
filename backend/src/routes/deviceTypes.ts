// src/routes/deviceTypes.ts
import { Router } from 'express';
import { authenticate } from '../middleware/authenticate';
import { requireRole } from '../middleware/requireRole';
import { validate } from '../middleware/validate';
import { typeSchema } from '../schemas/deviceType';
import * as repo from '../repositories/deviceTypeRepository';
import * as service from '../services/deviceTypeService';
import { parseId } from '../utils/parseId';

export const deviceTypesRouter = Router();
deviceTypesRouter.use(authenticate);   // everyone logged in may read

deviceTypesRouter.get('/', (req, res) => { res.json(repo.list()); });
deviceTypesRouter.post('/', requireRole('admin'), validate(typeSchema), (req, res) => {
  res.status(201).json(service.create(req.body));
});
deviceTypesRouter.put('/:id', requireRole('admin'), validate(typeSchema), (req, res) => {
  res.json(service.update(parseId(req.params.id), req.body));
});
deviceTypesRouter.delete('/:id', requireRole('admin'), (req, res) => {
  service.remove(parseId(req.params.id));
  res.status(204).end();
});