import { Router } from 'express';
import { z } from 'zod';
import { authenticate } from '../middleware/authenticate';
import { validate } from '../middleware/validate';
import { toPublic } from '../repositories/userRepository';
import * as userService from '../services/userService';

const profileSchema = z.object({
  name: z.string().trim().min(1).max(100),
  email: z.string().trim().toLowerCase().email().max(254),
});
const passwordSchema = z.object({
  currentPassword: z.string().min(1),
  newPassword: z.string().min(8).max(72),
});

export const meRouter = Router();
meRouter.use(authenticate);

meRouter.get('/', (req, res) => { res.json(toPublic(req.user!)); });

meRouter.put('/', validate(profileSchema), (req, res) => {
  const { name, email } = req.body as z.infer<typeof profileSchema>;
  res.json(userService.updateProfile(req.user!.id, name, email));
});

meRouter.put('/password', validate(passwordSchema), async (req, res) => {
  const { currentPassword, newPassword } = req.body as z.infer<typeof passwordSchema>;
  await userService.changePassword(req.user!.id, currentPassword, newPassword);
  res.status(204).end();
});