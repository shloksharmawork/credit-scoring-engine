import { PrismaClient, UserProfile, EmploymentType } from '@prisma/client';
import { ScoringService } from './scoring.service';

const prisma = new PrismaClient();
const scoringService = new ScoringService();

export class ProfileService {
    /**
     * Get user profile or create default if missing
     */
    async getProfile(userId: string): Promise<UserProfile> {
        let profile = await prisma.userProfile.findUnique({
            where: { userId }
        });

        if (!profile) {
            profile = await prisma.userProfile.create({
                data: { userId }
            });
        }

        return profile;
    }

    /**
     * Update user profile and trigger score recalculation
     */
    async updateProfile(userId: string, data: Partial<UserProfile>) {
        // Validation
        if (data.age !== undefined && data.age !== null && data.age < 18) {
            throw new Error('Age must be at least 18');
        }
        if (data.monthlyIncome !== undefined && data.monthlyIncome !== null && data.monthlyIncome < 0) {
            throw new Error('Monthly income must be non-negative');
        }
        if (data.currentEMI !== undefined && data.currentEMI !== null && data.currentEMI < 0) {
            throw new Error('Current EMI must be non-negative');
        }
        if (data.employmentType && !Object.values(EmploymentType).includes(data.employmentType)) {
            throw new Error('Invalid employment type');
        }

        // Update profile
        const profile = await prisma.userProfile.update({
            where: { userId },
            data: {
                ...data,
                updatedAt: new Date()
            }
        });

        // Trigger score recalculation
        const snapshot = await scoringService.scoreUser(userId);

        return {
            profile,
            score: snapshot.score,
            riskBand: snapshot.riskBand,
            reasons: snapshot.reasons
        };
    }
}
