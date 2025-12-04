import { PrismaClient, Transaction } from '@prisma/client';

const prisma = new PrismaClient();

export class TransactionService {
    async createTransaction(accountId: string, amount: number, category: string, merchant: string, type: 'DEBIT' | 'CREDIT', location?: string) {
        // Start a transaction to ensure balance update and transaction creation are atomic
        return prisma.$transaction(async (tx) => {
            const account = await tx.account.findUnique({ where: { id: accountId } });
            if (!account) {
                throw new Error('Account not found');
            }

            const amountNum = Number(amount);
            let newBalance = Number(account.balance);

            // Calculate new balance based on Account Type and Transaction Type
            if (account.type === 'CREDIT_CARD' || account.type === 'LOAN') {
                // For Liability Accounts:
                // DEBIT (Spend) -> Increases Balance (Debt)
                // CREDIT (Payment) -> Decreases Balance (Debt)
                if (type === 'DEBIT') {
                    newBalance += amountNum;
                    // Check Credit Limit
                    if (account.creditLimit && newBalance > Number(account.creditLimit)) {
                        throw new Error('Credit limit exceeded');
                    }
                } else {
                    newBalance -= amountNum;
                }
            } else {
                // For Asset Accounts (Checking/Savings):
                // DEBIT (Withdrawal/Spend) -> Decreases Balance
                // CREDIT (Deposit) -> Increases Balance
                if (type === 'DEBIT') {
                    newBalance -= amountNum;
                    // Check Overdraft (assuming 0 limit for now)
                    if (newBalance < 0) {
                        throw new Error('Insufficient funds');
                    }
                } else {
                    newBalance += amountNum;
                }
            }

            await tx.account.update({
                where: { id: accountId },
                data: { balance: newBalance },
            });

            const now = new Date();
            return tx.transaction.create({
                data: {
                    accountId,
                    amount: amountNum,
                    type,
                    category,
                    merchant,
                    location,
                    month: now.getMonth() + 1, // 1-12
                    year: now.getFullYear(),
                },
            });
        });
    }

    async getTransactions(accountId: string) {
        return prisma.transaction.findMany({
            where: { accountId },
            orderBy: { timestamp: 'desc' },
        });
    }

    async getSpendingMetrics(userId: string) {
        // Get all accounts for user
        const accounts = await prisma.account.findMany({
            where: { userId },
            include: { transactions: true }
        });

        let totalCreditPayments = 0;
        let onTimePayments = 0;
        const monthlySpend: Record<string, number> = {};

        accounts.forEach(account => {
            account.transactions.forEach(tx => {
                // Spending Severity (DEBIT transactions)
                if (tx.type === 'DEBIT') {
                    const key = `${tx.year}-${String(tx.month).padStart(2, '0')}`;
                    monthlySpend[key] = (monthlySpend[key] || 0) + Number(tx.amount);
                }

                // On-Time Payment Ratio (CREDIT payments on Liability Accounts)
                if ((account.type === 'CREDIT_CARD' || account.type === 'LOAN') && tx.type === 'CREDIT') {
                    totalCreditPayments++;
                    if (!tx.isLatePayment) {
                        onTimePayments++;
                    }
                }
            });
        });

        // Average last 3 months spending
        const sortedMonths = Object.keys(monthlySpend).sort().reverse().slice(0, 3);
        let totalLast3Months = 0;
        sortedMonths.forEach(month => {
            totalLast3Months += monthlySpend[month];
        });
        const averageLast3Months = sortedMonths.length > 0 ? totalLast3Months / sortedMonths.length : 0;

        // On-Time Payment Ratio
        const onTimePaymentRatio = totalCreditPayments > 0 ? onTimePayments / totalCreditPayments : 1.0;

        return {
            monthlySpend,
            averageLast3Months,
            onTimePaymentRatio
        };
    }

    async getTransactionSummary(userId: string) {
        const accounts = await prisma.account.findMany({
            where: { userId },
            include: { transactions: true }
        });

        const monthlyTotals: Record<string, number> = {};
        const categories: Record<string, number> = {};

        accounts.forEach(account => {
            account.transactions.forEach(tx => {
                if (tx.type === 'DEBIT') {
                    const key = `${tx.year}-${String(tx.month).padStart(2, '0')}`;
                    monthlyTotals[key] = (monthlyTotals[key] || 0) + Number(tx.amount);

                    categories[tx.category] = (categories[tx.category] || 0) + Number(tx.amount);
                }
            });
        });

        return {
            monthlyTotals,
            categories
        };
    }
}
