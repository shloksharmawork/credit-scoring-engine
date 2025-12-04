import { Router } from 'express';
import { AccountService } from '../services/account.service';
import { authenticate, AuthRequest } from '../middleware/auth.middleware';

const router = Router();
const accountService = new AccountService();

router.post('/', authenticate, async (req: AuthRequest, res) => {
  try {
    const { type, creditLimit } = req.body;
    const userId = req.user!.userId;
    const account = await accountService.createAccount(userId, type, creditLimit);
    res.json(account);
  } catch (error: any) {
    res.status(400).json({ message: error.message });
  }
});

router.get('/', authenticate, async (req: AuthRequest, res) => {
  try {
    const userId = req.user!.userId;
    const accounts = await accountService.getAccounts(userId);
    res.json(accounts);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
});

export default router;
