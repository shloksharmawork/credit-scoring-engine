import { Request, Response, NextFunction } from 'express';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();
// Prisma client instance

export interface AuthRequest extends Request {
    user?: {
        userId: string;
        role: string;
    };
}

export const auditLog = (action: string) => {
    return async (req: AuthRequest, res: Response, next: NextFunction) => {
        // Proceed with request first
        next();

        // Log after response is sent (or concurrently)
        // Note: In a real production app, you might want to use a queue or ensure this doesn't block if awaited
        if (req.user && req.user.userId) {
            try {
                await prisma.auditLog.create({
                    data: {
                        userId: req.user.userId,
                        action: action,
                        ipAddress: req.ip || req.socket.remoteAddress,
                        details: `${req.method} ${req.originalUrl}`
                    }
                });
            } catch (error) {
                console.error('Failed to create audit log:', error);
            }
        }
    };
};
