import type { ErrorRequestHandler } from 'express';
import { AppError } from '../error';

export const errorHandler: ErrorRequestHandler = (err, req, res, next) => {
    if (err instanceof AppError) {
        res.status(err.status).json({
            error: {
                code: err.code,
                message: err.message,
                details: err.details
            }
        })
        return;
    }
    const bodyError = err as { type?: string };
    if (bodyError.type === 'entity.parse.failed') {
        res.status(400).json({ error: { code: 'VALIDATION', message: 'Request body is not valid JSON' } });
        return;
    }
    if (bodyError.type === 'entity.too.large') {
        res.status(413).json({ error: { code: 'PAYLOAD_TOO_LARGE', message: 'Request body is too large' } });
        return;
    }
    console.error(err);
    res.status(500).json(
        {
            error: {
                code: 'INTERNAL',
                message: 'Something went wrong in server'
            }
        }
    )
}