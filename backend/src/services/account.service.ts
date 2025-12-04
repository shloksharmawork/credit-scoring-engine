import { PrismaClient, Account, AccountType } from '@prisma/client';

const prisma = new PrismaClient();

export class AccountService {
    async createAccount(userId: string, type: AccountType, creditLimit?: number) {
        return prisma.account.create({
            data: {
                userId,
                type,
                creditLimit,
                balance: 0,
            },
        });
    }

    async getAccounts(userId: string) {
        return prisma.account.findMany({
            where: { userId },
            include: { transactions: true },
        });
    }

    async getAccountById(accountId: string, userId: string) {
        return prisma.account.findFirst({
            where: { id: accountId, userId },
            include: { transactions: true },
        });
    }
}
