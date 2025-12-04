import { Router, Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { ScoringService } from '../services/scoring.service';
import { hashEmail } from '../utils/encryption';

const router = Router();
const prisma = new PrismaClient();
const scoringService = new ScoringService();

// Define a type for the request body
interface PartnerScoreRequest {
    apiKey: string;
    email: string;
}

router.post('/score', async (req: Request<{}, {}, PartnerScoreRequest>, res: Response) => {
    try {
        const { apiKey, email } = req.body;

        if (!apiKey || !email) {
            return res.status(400).json({ message: 'apiKey and email are required' });
        }

        // 1. Validate API Key
        const partner = await prisma.partnerApp.findUnique({
            where: { apiKey }
        });

        if (!partner) {
            return res.status(401).json({ message: 'Invalid API Key' });
        }

        // 2. Find User (by emailHash since email is encrypted)
        const emailHash = hashEmail(email);
        console.log(`Partner API Lookup: Email=${email}, Hash=${emailHash}`);
        const user = await prisma.user.findUnique({
            where: { emailHash },
            include: { profile: true }
        });

        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        // 3. Get Score (Calculate fresh or retrieve latest)
        // We'll calculate fresh to ensure latest data
        const scoreSnapshot = await scoringService.calculateScore(user.id);

        // 4. Calculate DTI
        let dti = 0;
        if (user.profile && user.profile.monthlyIncome && user.profile.currentEMI) {
            if (user.profile.monthlyIncome > 0) {
                dti = Math.round((user.profile.currentEMI / user.profile.monthlyIncome) * 100);
            }
        }

        // 5. Calculate Employment Risk
        // Mapping: SALARIED -> 0.1, BUSINESS -> 0.4, RETIRED -> 0.6, Others -> 0.8
        let employmentRisk = 0.8;
        if (user.profile && user.profile.employmentType) {
            switch (user.profile.employmentType) {
                case 'SALARIED':
                    employmentRisk = 0.10;
                    break;
                case 'BUSINESS':
                    employmentRisk = 0.40;
                    break;
                case 'RETIRED':
                    employmentRisk = 0.60;
                    break;
            }
        }

        // 6. Return Response
        res.json({
            score: scoreSnapshot.score,
            riskBand: scoreSnapshot.riskBand,
            dti,
            employmentRisk
        });

    } catch (error: any) {
        console.error('Partner API Error:', error);
        res.status(500).json({ message: 'Internal Server Error' });
    }
});

export default router;
