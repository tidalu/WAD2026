import { Router } from 'express';
import { authenticate } from '../middleware/authenticate';
import { requireRole } from '../middleware/requireRole';
import { validate } from '../middleware/validate';
import { deviceSchema } from '../schemas/device';
import * as repo from '../repositories/deviceRepository';
import * as service from '../services/deviceService';
import { workRecordSchema } from '../schemas/workRecord';
import * as workRecords from '../services/workRecordService';
import * as history from '../repositories/historyRepository';
import { deviceQuerySchema } from '../schemas/deviceQuery';
import { AppError } from '../error';
import { parseId } from '../utils/parseId';


export const devicesRouter = Router();
devicesRouter.use(authenticate);

devicesRouter.get('/', (req, res) => {
  const parsed = deviceQuerySchema.safeParse(req.query);
  if (!parsed.success) {
    throw new AppError(400, 'VALIDATION', 'Invalid query parameters', parsed.error.issues);
  }
  res.json(repo.search(parsed.data));
});  // C1 replaces this
devicesRouter.get('/:id', (req, res) => { res.json(service.get(parseId(req.params.id))); });

const canWrite = requireRole('technician', 'admin');
devicesRouter.post('/', canWrite, validate(deviceSchema), (req, res) => {
  res.status(201).json(service.create(req.body));
});
devicesRouter.put('/:id', canWrite, validate(deviceSchema), (req, res) => {
  res.json(service.update(parseId(req.params.id), req.body));
});
devicesRouter.post('/:id/withdraw', canWrite, (req, res) => {
  res.json(service.withdraw(parseId(req.params.id)));
});
devicesRouter.delete('/:id', canWrite, (req, res) => {
  service.remove(parseId(req.params.id));
  res.status(204).end();
});

devicesRouter.post('/:id/work-records', canWrite, validate(workRecordSchema), (req, res) => {
  res.status(201).json(workRecords.create(req.user!, parseId(req.params.id), req.body));
});
devicesRouter.get('/:id/work-records', (req, res) => {
  res.json(workRecords.listForDevice(parseId(req.params.id)));
});

devicesRouter.get('/:id/history', (req, res) => {
  const id = parseId(req.params.id);
  service.get(id);                  // 404 if the device does not exist
  res.json(history.forDevice(id));  // no status check: withdrawn devices keep their history
});