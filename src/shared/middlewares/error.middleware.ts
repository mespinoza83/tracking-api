import { Request, Response, NextFunction } from 'express';
import { success, ZodError } from 'zod';
import { Prisma } from '@prisma/client';
import { AppError } from '../errors/AppError';

export function errorMiddleware(error: any, req: Request, res: Response, next: NextFunction) {
    /*
     * ZOD
     */
    if (error instanceof ZodError) {
        return res.status(400).json({
            success: false,
            message: "Validation error",
            errors: error.issues.map(err => ({
                    field: err.path.join("."),
                    message: err.message
                }))
        });
    }

    /*
     * Prisma
     */
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
        return res.status(400).json({
            success: false,
            message: 'Database error',
            code: error.code,
            meta: error.meta
        });
    }

    /*
     * AppError
     */
    if (error instanceof AppError) {
        return res.status(error.statusCode).json({
            success: false,
            message: error.message
        });
    }

    /*
     * Other errors
     */
    console.error('Unexpected error:', error);
    return res.status(500).json({
        success: false,
        message: 'Internal server error'
    });
}