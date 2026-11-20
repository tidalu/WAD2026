import express from 'express';
import { errorHandler } from './middleware/errorHandler';
import { authRouter } from './routes/auth';
import { devicesRouter } from './routes/devices';
import { meRouter } from './routes/me';
import { usersRouter } from './routes/users';
export const app = express();


app.use(express.json({ limit: '100kb' }));
app.get('/api/health', (req, res) => {
    res.json({
        status: 'ok'
    });
});
app.use('/api/auth', authRouter);
app.use('/api/me', meRouter);
app.use('/api/devices', devicesRouter);
app.use('/api/users', usersRouter);
app.use((req, res) => {
    res.status(404).json({
        error: {
            code: 'NOT_FOUND',
            message: 'The requested resource was not found'
        }
    })
})
app.use(errorHandler);