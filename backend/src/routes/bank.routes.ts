import { Router } from 'express';
import { BankService } from '../services/bank.service';
import { authenticate, AuthRequest } from '../middleware/auth.middleware';

const router = Router();
const bankService = new BankService();

// Connect Bank (Simulate)
router.post('/connect', authenticate, async (req: AuthRequest, res) => {
    try {
        const userId = req.user?.userId;
        if (!userId) {
            return res.status(401).json({ message: 'Unauthorized' });
        }
        const accounts = await bankService.connectBank(userId);
        res.json({ message: 'Bank connected successfully', accounts });
    } catch (error: any) {
        console.error('Bank Connect Error:', error);
        res.status(500).json({ message: error.message });
    }
});

// Refresh Transactions (Simulate)
router.post('/refresh', authenticate, async (req: AuthRequest, res) => {
    try {
        const userId = req.user?.userId;
        if (!userId) {
            return res.status(401).json({ message: 'Unauthorized' });
        }
        const transactions = await bankService.refreshTransactions(userId);
        res.json({ message: 'Transactions refreshed', newTransactions: transactions });
    } catch (error: any) {
        console.error('Bank Refresh Error:', error);
        res.status(500).json({ message: error.message });
    }
});

export default router;
