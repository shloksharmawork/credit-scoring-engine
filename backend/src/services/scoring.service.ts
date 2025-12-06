import { PrismaClient, ScoreSnapshot, Transaction } from '@prisma/client';
import axios from 'axios';
import { TransactionService } from './transaction.service';

const prisma = new PrismaClient();
const ML_SERVICE_URL = process.env.ML_SERVICE_URL || 'http://localhost:8000';

interface CreditMetrics {
    total_credit_limit: number;
    total_balance: number;
    on_time_payment_ratio: number;
    credit_age_months: number;
    num_accounts: number;
    num_recent_inquiries: number;
    num_delinquencies: number;
}

interface MLScoreResponse {
    score: number;
    risk_band: string;
    reason_codes: string[];
}

export class ScoringService {
    /**
     * Calculate user credit metrics from database
     */
    async getUserCreditMetrics(userId: string): Promise<CreditMetrics> {
        // Fetch user with all accounts and transactions
        const user = await prisma.user.findUnique({
            where: { id: userId },
            include: {
                accounts: {
                    include: {
                        transactions: true
                    }
                },
                scores: {
                    orderBy: { createdAt: 'desc' },
                    take: 100 // Last 100 score requests for inquiry tracking
                }
            }
        });

        if (!user) {
            throw new Error('User not found');
        }

        // Calculate total credit limit and balance
        let total_credit_limit = 0;
        let total_balance = 0;
        let total_transactions = 0;
        let on_time_transactions = 0;
        let oldest_account_date: Date | null = null;
        let num_delinquencies = 0;

        user.accounts.forEach(account => {
            // Sum credit limits (only for credit accounts)
            if (account.creditLimit) {
                total_credit_limit += Number(account.creditLimit);
            }

            // Sum balances
            total_balance += Number(account.balance);

            // Track oldest account
            if (!oldest_account_date || account.openedAt < oldest_account_date) {
                oldest_account_date = account.openedAt;
            }

            // Analyze transactions for payment history and spending
            account.transactions.forEach((tx: Transaction) => {
                total_transactions++;

                // On-time payment ratio:
                // For Credit Cards/Loans: CREDIT transactions are payments.
                // If isLatePayment is true, it's a delinquency.
                if (tx.isLatePayment) {
                    num_delinquencies++;
                } else {
                    // If it's a payment (CREDIT type for liability accounts), count as on-time
                    if ((account.type === 'CREDIT_CARD' || account.type === 'LOAN') && tx.type === 'CREDIT') {
                        on_time_transactions++;
                    }
                    // For asset accounts, everything is "on-time" unless flagged late (e.g. overdraft fee)
                    else if (account.type === 'CHECKING' || account.type === 'SAVINGS') {
                        on_time_transactions++;
                    }
                }
            });
        });

        // Calculate on-time payment ratio
        const on_time_payment_ratio = total_transactions > 0
            ? (total_transactions - num_delinquencies) / total_transactions
            : 1.0;

        // Calculate credit age in months
        const credit_age_months = oldest_account_date
            ? Math.floor((Date.now() - new Date(oldest_account_date).getTime()) / (1000 * 60 * 60 * 24 * 30))
            : 0;

        // Count recent inquiries (score requests in last 6 months)
        const six_months_ago = new Date();
        six_months_ago.setMonth(six_months_ago.getMonth() - 6);
        const num_recent_inquiries = user.scores.filter(
            score => score.createdAt >= six_months_ago
        ).length;

        return {
            total_credit_limit,
            total_balance,
            on_time_payment_ratio,
            credit_age_months,
            num_accounts: user.accounts.length,
            num_recent_inquiries,
            num_delinquencies
        };
    }

    /**
     * Score a user by calling ML service and storing result
     */
    /**
     * Score a user by calling ML service and storing result
     */
    async scoreUser(userId: string): Promise<ScoreSnapshot> {
        // 1. Get credit metrics
        const metrics = await this.getUserCreditMetrics(userId);

        // Fetch user profile for DTI and Employment
        const profile = await prisma.userProfile.findUnique({ where: { userId } });

        // Fetch Spending Metrics
        const transactionService = new TransactionService();
        const spendingMetrics = await transactionService.getSpendingMetrics(userId);

        // Ensure metrics are within valid ranges for ML service
        const safeMetrics = {
            ...metrics,
            total_balance: Math.max(0, metrics.total_balance),
            credit_age_months: Math.max(0, metrics.credit_age_months),
            on_time_payment_ratio: Math.max(0, Math.min(1, metrics.on_time_payment_ratio))
        };

        // 2. Call ML service (Base Score)
        let mlResponse: MLScoreResponse;
        try {
            const response = await axios.post<MLScoreResponse>(
                `${ML_SERVICE_URL}/predict_score`,
                safeMetrics,
                {
                    headers: { 'Content-Type': 'application/json' },
                    timeout: 5000
                }
            );
            mlResponse = response.data;
        } catch (error: any) {
            console.error('ML Service error:', error.message);
            // Fallback if ML fails
            mlResponse = {
                score: 650, // Default fallback score
                risk_band: 'Medium Risk',
                reason_codes: ['ML Service Unavailable']
            };
        }

        let finalScore = mlResponse.score;
        const reasons = [...mlResponse.reason_codes];

        // 3. Apply Rule-Based Adjustments (Risk Model B)

        // A) Debt-to-Income Ratio (DTI)
        if (profile && profile.monthlyIncome !== null && profile.currentEMI !== null && profile.monthlyIncome > 0) {
            const dti = (profile.currentEMI / profile.monthlyIncome) * 100;

            if (dti < 20) {
                finalScore += 40;
            } else if (dti >= 20 && dti < 40) {
                finalScore += 10;
            } else if (dti >= 40 && dti < 60) {
                finalScore -= 30;
                reasons.push('R1 - High DTI ratio');
            } else if (dti >= 60) {
                finalScore -= 70;
                reasons.push('R1 - High DTI ratio');
            }
        } else {
            // If income is missing, we might penalize or just ignore DTI bonus
            // For now, let's add a reason if income is missing but EMI exists
            if (profile && profile.currentEMI && (!profile.monthlyIncome || profile.monthlyIncome === 0)) {
                reasons.push('R1 - Missing income data');
            }
        }

        // B) Employment Risk Score
        if (profile && profile.employmentType) {
            switch (profile.employmentType) {
                case 'SALARIED':
                    finalScore += 20;
                    break;
                case 'BUSINESS':
                    finalScore -= 10;
                    reasons.push('R3 - Business instability');
                    break;
                case 'RETIRED':
                    finalScore -= 30;
                    reasons.push('R2 - Retired / Higher risk income');
                    break;
            }
        }

        // C) Thin File Adjustment
        if (metrics.num_accounts < 2) {
            finalScore -= 40;
            reasons.push('R4 - Thin credit file');
        }

        // D) Transaction Impact (Missed Payments / High Utilization)
        if (metrics.num_delinquencies > 0) {
            finalScore -= 100; // Strong penalty
            reasons.push('Recent Delinquencies / Missed Payments');
        }

        // E) Spending Severity
        // if avg > 70% of income → -40
        if (profile && profile.monthlyIncome && profile.monthlyIncome > 0) {
            const spendingRatio = (spendingMetrics.averageLast3Months / profile.monthlyIncome) * 100;
            if (spendingRatio > 70) {
                finalScore -= 40;
                reasons.push('High Spending Severity (>70% of income)');
            }
        }

        // F) On-Time Payment Ratio
        // if < 80% → -60
        // Note: spendingMetrics.onTimePaymentRatio is 0-1. So 0.8 is 80%.
        if (spendingMetrics.onTimePaymentRatio < 0.8) {
            finalScore -= 60;
            reasons.push('Poor On-Time Payment Ratio (<80%)');
        }

        // Clamp score 300-900
        finalScore = Math.max(300, Math.min(900, finalScore));

        // Determine Risk Band
        let riskBand = 'HIGH'; // Default to HIGH (300-499)
        if (finalScore >= 700) riskBand = 'LOW';
        else if (finalScore >= 500) riskBand = 'MEDIUM';

        // 4. Store score snapshot in database
        const snapshot = await prisma.scoreSnapshot.create({
            data: {
                userId,
                score: Math.round(finalScore),
                riskBand,
                reasons
            }
        });

        return snapshot;
    }

    /**
     * Get user's latest score
     */
    async calculateScore(userId: string): Promise<ScoreSnapshot> {
        return this.scoreUser(userId);
    }

    /**
     * Get user's score history
     */
    async getScoreHistory(userId: string): Promise<ScoreSnapshot[]> {
        return prisma.scoreSnapshot.findMany({
            where: { userId },
            orderBy: { createdAt: 'desc' },
            take: 10 // Return last 10 snapshots as per requirement
        });
    }
}
