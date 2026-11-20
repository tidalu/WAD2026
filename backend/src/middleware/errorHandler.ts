import type { ErrorRequestHandler } from 'express';
import { AppError } from '../error';

export const errorHandler: ErrorRequestHandler = (err, req, res, next) => {
    if(err instanceof AppError) {
        res.status(err.status).json({
            error: {
                code: err.code, 
                message: err.message, 
                details: err.details
            }
        })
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