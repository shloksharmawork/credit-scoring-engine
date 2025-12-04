import { Router } from 'express';
import { TransactionService } from '../services/transaction.service';
import { authenticate, AuthRequest } from '../middleware/auth.middleware';

const router = Router();
const transactionService = new TransactionService();

router.post('/', authenticate, async (req: AuthRequest, res) => {
  try {
    const { accountId, amount, category, merchant, type, location } = req.body;
    // In a real app, we should verify the account belongs to the user
    const transaction = await transactionService.createTransaction(accountId, amount, category, merchant, type, location);
    res.json(transaction);
  } catch (error: any) {
    res.status(400).json({ message: error.message });
  }
});

router.get('/summary', authenticate, async (req: AuthRequest, res) => {
  try {
    const userId = req.user?.userId;
    if (!userId) {
      return res.status(401).json({ message: 'Unauthorized' });
    }
    const summary = await transactionService.getTransactionSummary(userId);
    res.json(summary);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
});

router.get('/', authenticate, async (req: AuthRequest, res) => {
  try {
    const { accountId } = req.query;
    if (!accountId) {
      return res.status(400).json({ message: 'AccountId is required' });
    }
    // Verify account ownership here
    const transactions = await transactionService.getTransactions(accountId as string);
    res.json(transactions);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
});

export default router;
