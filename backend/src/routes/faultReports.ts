// src/routes/faultReports.ts
import { Router } from 'express';
import { z } from 'zod';
import { AppError } from '../error';
import { authenticate } from '../middleware/authenticate';
import { requireRole } from '../middleware/requireRole';
import { validate } from '../middleware/validate';
import * as repo from '../repositories/faultReportRepository';
import * as service from '../services/faultReportService';
import { changeStatus } from '../services/faultWorkflowService';
import { parseId } from '../utils/parseId';

const STATUSES = ['reported', 'accepted', 'in_repair', 'resolved', 'rejected'] as const;
const createSchema = z.object({
    deviceId: z.number().int().positive(),
    description: z.string().trim().min(1).max(1000),
    urgency: z.enum(['low', 'medium', 'high', 'critical']),
});

export const faultReportsRouter = Router();
faultReportsRouter.use(authenticate);

faultReportsRouter.post('/', validate(createSchema), (req, res) => {
    res.status(201).json(service.create(req.user!, req.body));
});

// declared before '/:id', otherwise Express reads the word 'mine' as an id
faultReportsRouter.get('/mine', (req, res) => {
    res.json(repo.listByReporter(req.user!.id));
});

faultReportsRouter.get('/', requireRole('technician', 'admin'), (req, res) => {
    const status = z.enum(STATUSES).optional().safeParse(req.query.status);
    if (!status.success) throw new AppError(400, 'VALIDATION', 'Invalid status filter');
    res.json(repo.listAll(status.data));
});

faultReportsRouter.get('/:id', (req, res) => {
    res.json(service.get(req.user!, parseId(req.params.id)));
});

const statusSchema = z.object({
    status: z.enum(['accepted', 'rejected', 'in_repair', 'resolved']),
    comment: z.string().trim().min(1).max(1000).optional(),
});

faultReportsRouter.patch('/:id/status', requireRole('technician', 'admin'),
    validate(statusSchema), (req, res) => {
        const { status, comment } = req.body as z.infer<typeof statusSchema>;
        res.json(changeStatus(parseId(req.params.id), status, comment ?? null));
    });