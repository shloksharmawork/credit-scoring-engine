import { Router } from 'express';
import { ScoringService } from '../services/scoring.service';
import { authenticate, AuthRequest } from '../middleware/auth.middleware';

const router = Router();
const scoringService = new ScoringService();

router.get('/', authenticate, async (req: AuthRequest, res) => {
    try {
        const userId = req.user!.userId;
        const snapshot = await scoringService.scoreUser(userId);

        // Return specific fields as requested
        res.json({
            score: snapshot.score,
            riskBand: snapshot.riskBand,
            reasons: snapshot.reasons,
            createdAt: snapshot.createdAt
        });
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
});

router.get('/history', authenticate, async (req: AuthRequest, res) => {
    try {
        const userId = req.user!.userId;
        const history = await scoringService.getScoreHistory(userId);
        res.json(history);
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
});

export default router;
