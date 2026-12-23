import { Router } from 'express';
import { z } from 'zod';
import { db } from '../db/connections';
import { isForeignKeyError, isSqliteError } from '../db/errors';
import { AppError } from '../error';
import { authenticate } from '../middleware/authenticate';
import { requireRole } from '../middleware/requireRole';
import { validate } from '../middleware/validate';
import { parseId } from '../utils/parseId';

interface LocationRow {
  id: number;
  name: string;
}

const locationSchema = z.object({
  name: z.string().trim().min(1).max(100),
});

function getLocation(id: number): LocationRow {
  const row = db.prepare('SELECT * FROM locations WHERE id = ?').get(id) as LocationRow | undefined;
  if (!row) throw new AppError(404, 'NOT_FOUND', 'Location not found');
  return row;
}

function saveOrConflict(fn: () => void): void {
  try {
    fn();
  } catch (e) {
    if (isSqliteError(e, 'SQLITE_CONSTRAINT_UNIQUE')) {
      throw new AppError(409, 'NAME_TAKEN', 'A location with this name already exists');
    }
    throw e;
  }
}

export const locationsRouter = Router();
locationsRouter.use(authenticate);

locationsRouter.get('/', (req, res) => {
  res.json(db.prepare('SELECT * FROM locations ORDER BY name').all() as LocationRow[]);
});

locationsRouter.post('/', requireRole('admin'), validate(locationSchema), (req, res) => {
  const { name } = req.body as z.infer<typeof locationSchema>;
  let id = 0;
  saveOrConflict(() => {
    id = Number(db.prepare('INSERT INTO locations (name) VALUES (?)').run(name).lastInsertRowid);
  });
  res.status(201).json(getLocation(id));
});

locationsRouter.put('/:id', requireRole('admin'), validate(locationSchema), (req, res) => {
  const id = parseId(req.params.id);
  getLocation(id);
  const { name } = req.body as z.infer<typeof locationSchema>;
  saveOrConflict(() => {
    db.prepare('UPDATE locations SET name = ? WHERE id = ?').run(name, id);
  });
  res.json(getLocation(id));
});

locationsRouter.delete('/:id', requireRole('admin'), (req, res) => {
  const id = parseId(req.params.id);
  getLocation(id);
  try {
    db.prepare('DELETE FROM locations WHERE id = ?').run(id);
  } catch (e) {
    if (isForeignKeyError(e)) {
      throw new AppError(409, 'IN_USE', 'This location is used by devices and cannot be deleted');
    }
    throw e;
  }
  res.status(204).end();
});
