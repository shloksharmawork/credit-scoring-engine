import { PrismaClient } from '@prisma/client';
import cron from 'node-cron';
import { TransactionService } from './transaction.service';

const prisma = new PrismaClient();
const transactionService = new TransactionService();

export class BankService {
    // 1. Simulate Bank Connection
    async connectBank(userId: string) {
        // Create 3 fake accounts
        const accounts = [
            { type: 'SAVINGS', balance: 5000 + Math.random() * 10000, creditLimit: undefined },
            { type: 'CREDIT_CARD', balance: 1000 + Math.random() * 2000, creditLimit: 50000 },
            { type: 'LOAN', balance: 150000, creditLimit: 200000 } // Loan balance is usually debt, so positive here means outstanding
        ];

        const createdAccounts = [];

        for (const acc of accounts) {
            const account = await prisma.account.create({
                data: {
                    userId,
                    type: acc.type as any,
                    balance: acc.balance,
                    creditLimit: acc.creditLimit,
                }
            });
            createdAccounts.push(account);

            // Add some initial transactions
            await this.generateRandomTransactions(account.id, 5);
        }

        return createdAccounts;
    }

    // 2. Refresh Transactions
    async refreshTransactions(userId: string) {
        const accounts = await prisma.account.findMany({ where: { userId } });
        const newTransactions = [];

        for (const account of accounts) {
            // Generate 1-3 new transactions per account
            const count = Math.floor(Math.random() * 3) + 1;
            const txs = await this.generateRandomTransactions(account.id, count);
            newTransactions.push(...txs);
        }

        return newTransactions;
    }

    // Helper to generate random transactions
    private async generateRandomTransactions(accountId: string, count: number) {
        const categories = ['Food', 'Fuel', 'Rent', 'EMI', 'Shopping', 'Entertainment', 'Utilities'];
        const merchants = ['Walmart', 'Shell', 'Landlord', 'Bank EMI', 'Amazon', 'Netflix', 'Electric Co'];
        const types = ['DEBIT', 'CREDIT'];

        const transactions = [];

        for (let i = 0; i < count; i++) {
            const isDebit = Math.random() > 0.2; // 80% chance of debit
            const type = isDebit ? 'DEBIT' : 'CREDIT';
            const amount = isDebit ? (Math.random() * 100 + 10) : (Math.random() * 1000 + 500);
            const category = categories[Math.floor(Math.random() * categories.length)];
            const merchant = merchants[Math.floor(Math.random() * merchants.length)];

            // For EMI, make it specific
            let finalCategory = category;
            let finalMerchant = merchant;
            if (Math.random() < 0.1) { // 10% chance of EMI
                finalCategory = 'EMI';
                finalMerchant = 'Bank Loan EMI';
            }

            const tx = await transactionService.createTransaction(
                accountId,
                parseFloat(amount.toFixed(2)),
                finalCategory,
                finalMerchant,
                type as any
            );
            transactions.push(tx);
        }
        return transactions;
    }

    // 3. Cron Simulation
    startCronSimulation() {
        // Run every hour
        cron.schedule('0 * * * *', async () => {
            console.log('Running hourly bank simulation...');
            try {
                // Get all users (in a real app, maybe batch this)
                const users = await prisma.user.findMany();
                for (const user of users) {
                    await this.refreshTransactions(user.id);
                }
                console.log(`Simulated transactions for ${users.length} users.`);
            } catch (error) {
                console.error('Error in cron simulation:', error);
            }
        });
        console.log('Bank simulation cron started.');
    }
}
