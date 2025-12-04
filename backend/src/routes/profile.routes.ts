import { Router } from 'express';
import { ProfileService } from '../services/profile.service';
import { AuthRequest } from '../middleware/auth.middleware';

const router = Router();
const profileService = new ProfileService();

// Get Profile
router.get('/', async (req: AuthRequest, res) => {
    try {
        if (!req.user) {
            return res.status(401).json({ error: 'Unauthorized' });
        }
        const profile = await profileService.getProfile(req.user.userId);
        res.json({ profile });
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
});

// Update Profile
router.put('/', async (req: AuthRequest, res) => {
    try {
        if (!req.user) {
            return res.status(401).json({ error: 'Unauthorized' });
        }
        const result = await profileService.updateProfile(req.user.userId, req.body);
        res.json(result);
    } catch (error: any) {
        res.status(400).json({ message: error.message });
    }
});

export default router;
