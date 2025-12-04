import { Router } from 'express';
import { AuthService } from '../services/auth.service';
import { PrismaClient } from '@prisma/client';

const router = Router();
const authService = new AuthService();
const prisma = new PrismaClient();

function formatResponse(result: any) {
    return {
        userId: result.user.id,
        email: result.user.email,
        name: result.user.name,
        role: result.user.role,
        token: result.token,
        refreshToken: result.refreshToken
    };
}

router.post('/register', async (req, res) => {
    try {
        const { email, password, name, role } = req.body;
        const result = await authService.register(email, password, name, role);
        res.json(formatResponse(result));
    } catch (error: any) {
        res.status(400).json({ message: error.message });
    }
});

router.post('/login', async (req, res) => {
    try {
        const { email, password } = req.body;
        const result = await authService.login(email, password);

        // Audit Log for Login
        try {
            await prisma.auditLog.create({
                data: {
                    userId: result.user.id,
                    action: 'LOGIN',
                    ipAddress: req.ip || req.socket.remoteAddress,
                    details: 'User logged in successfully'
                }
            });
        } catch (logError) {
            console.error('Failed to log login:', logError);
        }

        res.json(formatResponse(result));
    } catch (error: any) {
        res.status(401).json({ message: error.message });
    }
});

router.post('/refresh-token', async (req, res) => {
    try {
        const { token } = req.body;
        const result = await authService.refreshToken(token);
        res.json(formatResponse(result));
    } catch (error: any) {
        res.status(401).json({ message: error.message });
    }
});

export default router;
