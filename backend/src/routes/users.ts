import { Router } from 'express';
import { z } from 'zod';
import { authenticate } from '../middleware/authenticate';
import { requireRole } from '../middleware/requireRole';
import { validate } from '../middleware/validate';
import * as users from '../repositories/userRepository';
import * as userService from '../services/userService';
import { parseId } from '../utils/parseId';

const roleSchema = z.object({ role: z.enum(['staff', 'technician', 'admin']) });
const activeSchema = z.object({ active: z.boolean() });

export const usersRouter = Router();
usersRouter.use(authenticate, requireRole('admin'));

usersRouter.get('/', (req, res) => { res.json(users.listAll().map(users.toPublic)); });

usersRouter.patch('/:id/role', validate(roleSchema), (req, res) => {
  res.json(userService.changeRole(req.user!, parseId(req.params.id), req.body.role));
});

usersRouter.patch('/:id/active', validate(activeSchema), (req, res) => {
  res.json(userService.setActive(req.user!, parseId(req.params.id), req.body.active));
});