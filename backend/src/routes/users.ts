import { Router } from 'express';
import { authenticate } from '../middleware/authenticate';
import { requireRole } from '../middleware/requireRole';
import { findAll, toPublic } from '../repositories/userRepository';

export const usersRouter = Router();

usersRouter.get('/', authenticate, requireRole('admin'), (_req, res) => {
  res.json(findAll().map(toPublic));
});
