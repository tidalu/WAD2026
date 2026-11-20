import express from 'express';
import { errorHandler } from './middleware/errorHandler';

export const app = express();
app.use(express.json({ limit: '100kb' }));
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' });
});
app.use((req, res) => {
  res.status(404).json({
    error: {
      code: 'NOT_FOUND',
      message: 'The requested resource was not found',
    },
  });
});
app.use(errorHandler);
