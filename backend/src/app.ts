// src/app.ts   (final shape: security, parsing, routers, 404, error handler)
import express from 'express';
import helmet from 'helmet';
import { rateLimit } from 'express-rate-limit';
import { errorHandler } from './middleware/errorHandler';
import { authRouter } from './routes/auth';
import { meRouter } from './routes/me';
import { usersRouter } from './routes/users';
import { deviceTypesRouter } from './routes/deviceTypes';
import { locationsRouter } from './routes/locations';
import { inspectionsRouter } from './routes/inspections';
import { devicesRouter } from './routes/devices';
import { faultReportsRouter } from './routes/faultReports';
import { statsRouter } from './routes/stats';
import * as path from 'path';

export const app = express();

app.use(helmet());
app.use(express.json({ limit: '100kb' }));
app.use('/api/auth', rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 30,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  skip: () => process.env.NODE_ENV === 'test',   // tests log in many times
}));

app.get('/api/health', (req, res) => { res.json({ status: 'ok' }); });
app.use('/api/auth', authRouter);
app.use('/api/me', meRouter);
app.use('/api/users', usersRouter);
app.use('/api/device-types', deviceTypesRouter);
app.use('/api/locations', locationsRouter);
app.use('/api/devices/inspections', inspectionsRouter);   // before devicesRouter
app.use('/api/devices', devicesRouter);
app.use('/api/fault-reports', faultReportsRouter);
app.use('/api/stats', statsRouter);

// Serve local AngularJS assets and the frontend app after API routes
const backendRoot = __dirname.includes(`${path.sep}dist${path.sep}`)
  ? path.resolve(__dirname, '../..')
  : path.resolve(__dirname, '..');
app.use('/vendor/angular', express.static(path.join(backendRoot, 'node_modules/angular')));
app.use('/vendor/angular-route', express.static(path.join(backendRoot, 'node_modules/angular-route')));
app.use(express.static(path.join(backendRoot, '../frontend')));

app.use('/api', (req, res) => {
  res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Route not found' } });
});
app.use((req, res) => {
  res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Route not found' } });
});
app.use(errorHandler);