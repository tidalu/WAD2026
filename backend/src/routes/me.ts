import { Router } from 'express';
import { authenticate } from '../middleware/authenticate';
import { toPublic } from '../repositories/userRepository';

export const meRouter = Router();
meRouter.get('/', authenticate, (req, res) => { res.json(toPublic(req.user!)); });
