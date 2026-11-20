import { Router } from 'express';
import { z } from 'zod';
import { validate } from '../middleware/validate';
import * as auth from '../services/authService';

const registerSchema = z.object({
  name: z.string().trim().min(1).max(100),
  email: z.string().trim().toLowerCase().email().max(254),
  password: z.string().min(8).max(72),   // bcrypt ignores bytes after 72
});
const loginSchema = z.object({
  email: z.string().trim().toLowerCase(),
  password: z.string().min(1),
});

export const authRouter = Router();

authRouter.post('/register', validate(registerSchema), async (req, res) => {
  res.status(201).json(await auth.register(req.body));
});

authRouter.post('/login', validate(loginSchema), async (req, res) => {
  const { email, password } = req.body as z.infer<typeof loginSchema>;
  res.json(await auth.login(email, password));
});